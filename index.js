const dotenv = require('dotenv').config();
const { log } = require('console');
const fs = require('fs');
const TelegramApi = require('node-telegram-bot-api');
const makeFetchCookie = require('fetch-cookie').default;
const fetchCookie = makeFetchCookie(fetch);
const { keyboard } = require('telegraf/markup');
const User = require("./User");
const connectDB = require("./db");

const adminStatus = {}
const adminPost = {}

const bot = new TelegramApi(process.env.TOKEN, {
    polling:{
        interval: 200,
        autoStart: true
    }
});

const start = () => {

    // [] - массив объектов
    bot.setMyCommands([
        {command: '/start', description: 'Запустить Code.ak бот'},
        {command: '/menu', description: 'Открыть меню'},

    ])

    bot.on('message', async msg => {
        const text = msg.text;
        const chatId = msg.chat.id;
        const name = msg.chat.first_name;
        
        const photo = fs.createReadStream('C:/Users/Honor/Documents/codeak_bot/logo/codeak_logo.jpg');

        if (text === '/start'){
            const user = await User.findOne({
                telegramId: msg.from.id
            })

            if (!user) {
                await User.create({
                    telegramId: msg.from.id,
                    username: msg.from.username,
                })
            }
            return bot.sendPhoto(chatId, photo, {
                caption: `<tg-emoji emoji-id="5458904472598095631">👋</tg-emoji> <b>Добро пожаловать в справочный бот Code.ak, ${name}!!\n\nCode.ak</b> — это учебно-проектная среда для студентов 1-3 курса: алгоритмы, веб, базы данных, командные проекты, рейтинги и участие в хакатонах.\nМы даём больше, чем стандартные курсы: погружаемся в архитектуру, тестирование, командные процессы и современные практики, чтобы сформировать глубокое понимание, а не только понимание теории.`,
                parse_mode: 'HTML',

                reply_markup: {
                inline_keyboard: [
                    [{text: ' Подписаться на тг канал', url:'https://t.me/ruCodeak', "icon_custom_emoji_id":"5372849966689566579"}],
                    [{text: ' Перейти на сайт', url: 'https://codeak.ru/news', "icon_custom_emoji_id":"5372917041193828849"}]
                ] 
            }
            });
        }

        else if (text === '/menu'){
            return bot.sendMessage(chatId, 'Выберите вариант, который вас интересует', {
                reply_markup: {
                    keyboard: [
                        ['Новости', 'Курсы'],
                        ['Контакты'],
                        ['Закрыть меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        else if (text === 'Контакты') {
            parseContacts(chatId);
        }

        else if (text === 'Курсы') {
            parceCourses(chatId)
        }

        else if (text === 'Новости') {
            const msgWait = await bot.sendMessage(chatId, 'Подождите пару секунд...');
            setTimeout(async () => {
                await bot.deleteMessage(chatId, msgWait.message_id);
            }, 1000)

            parseNews(chatId);
        }

        else if (text === 'Главное меню'){
            return bot.sendMessage(chatId, 'Выберите вариант, который вас интересует', {
                reply_markup: {
                    keyboard: [
                        ['Новости', 'Курсы'],
                        ['Контакты'],
                        ['Закрыть меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        else if (text === 'Закрыть меню') {
            return bot.sendMessage(chatId, 'Меню закрыто', {
                reply_markup: {
                    remove_keyboard: true 
                }
            })
        }

        else if (text === '/admin'){
            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            return bot.sendMessage(chatId, 'Админ-панель', {
                reply_markup: {
                    keyboard: [
                        ['Рассылка'],
                        ['Главное меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        else if (text === 'Рассылка'){
            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            adminStatus[msg.from.id] = 'mailing'

            return bot.sendMessage(chatId,
                'Создай пост: можешь прикрепить текст, фото'
            );
        }

        else if (adminStatus[msg.from.id] === 'mailing'){

            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            adminPost[msg.from.id] = {
            text: msg.text || null,
            caption: msg.caption || null,
            photo: msg.photo || null,
            }

            adminStatus[msg.from.id] = null

            return bot.sendMessage(chatId, 'Предпросмотр. Разослать всем?', {
                reply_markup: {
                    keyboard: [
                        ['Отправить'], 
                        ['Редактировать'],
                        ['Отмена'],
                    ],
                    resize_keyboard: true
                }
            })
        }

        else if (text === 'Отправить') {
            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            const users = await User.find();
            const post = adminPost[msg.from.id];

            for (let u of users) {
                if (post.photo){
                    await bot.sendPhoto(
                        u.telegramId,
                        post.photo[post.photo.length - 1].file_id,
                        { caption: post.caption || post.text || '' }
                    )
                }

                else {
                    await bot.sendMessage(u.telegramId, post.text);
                }
            }

            adminPost[msg.from.id] = null

            await bot.sendMessage(chatId, 'Рассылка отправлена');

            return bot.sendMessage(chatId, 'Админ-панель', {
            reply_markup: {
                keyboard: [
                    ['Рассылка'],
                    ['Главное меню']
                ],
                resize_keyboard: true
            }
        });

        }

        else if (text === 'Редактировать') {
            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            adminStatus[msg.from.id] = 'editing';

            const post = adminPost[msg.from.id];

            return bot.sendMessage(chatId,
                `Отредактируй текст:\n\n${post.text || post.caption || ''}`);
        }

        else if (adminStatus[msg.from.id] === 'editing') {

            const post = adminPost[msg.from.id];

            if (!post) return;

            post.text = text || post.text;
            post.caption = text || post.caption;

            adminStatus[msg.from.id] = 'preview';

            return bot.sendMessage(chatId, 'Изменения сохранены. что дальше?',{
                    reply_markup: {
                        keyboard: [
                            ['Отправить'], 
                            ['Редактировать'],
                            ['Отмена'],
                        ],
                        resize_keyboard: true
                    }
                });
        }

        else if (text === 'Отмена') {

            const user = await User.findOne({ telegramId: msg.from.id });

            if(!user?.isAdmin){
                return bot.sendMessage(chatId, 'Такой команды не существует')
            }

            adminStatus[msg.from.id] = null;
            adminPost[msg.from.id] = null;

            return bot.sendMessage(chatId, 'Отменено', {
                reply_markup: {
                    keyboard: [
                        ['Рассылка'],
                        ['Главное меню']
                    ],
                    resize_keyboard: true
                }
            });
        }

        else {
            return bot.sendMessage(chatId, 'Такой команды не существует')
        }
    })

    bot.on('callback_query', async ctx => {
        const chatId = ctx.message.chat.id;
        const newsId = ctx.data;

        await login();

        const response = await fetchCookie(`https://codeak.ru/api/news/content/${newsId}`);

        const article = await response.json();

        const fileId = article.file_id;

        const res = await fetchCookie(`https://codeak.ru/api/news/files/${fileId}`);
        await bot.sendMessage(
        chatId,
        `*${article.title}*\n\n${article.content_md.replace(/[#*_`]/g, '')}`,
        {
            parse_mode: 'Markdown'
        }
        );

    })
}

async function login() {
    const response = await fetchCookie('https://codeak.ru/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
                loginoremail: process.env.EMAIL,
                password: process.env.PASSWORD
            })
    })

    const data = await response.json()

    return data

}

async function parceCourses(chatId){

    await login();

    const response = await fetchCookie('https://codeak.ru/api/courses/view')

    const courses = await response.json()

    const urlArr = [];
    const nameArr = [];
    
    const keyboard = [];

    for (let i of courses){

        urlArr.push(`https://codeak.ru/courses/${i.id}`)
        nameArr.push(`${i.title}`)
    }

    for (let i = 0; i < nameArr.length; i++){
        keyboard.push([{
            text: nameArr[i],
            url: urlArr[i]
        }])
    }

    const options = {
        reply_markup: JSON.stringify({
            inline_keyboard: keyboard
        })
    };

    await bot.sendMessage(chatId, 'Выберите раздел, который вас интересует, и изучайте материалы в удобном формате.', options)

}

async function parseNews(chatId) {

    await login();

    const response = await fetchCookie('https://codeak.ru/api/news/view')

    const news = await response.json()

    const titlesArr = []
    const keyboard = []
    const textArr = []
    const idArr = []

    for (let i of news.result.slice(1, 4)){
        const articleResponse = await fetchCookie(`https://codeak.ru/api/news/content/${i.id}`)
        const article = await articleResponse.json()

        
        titlesArr.push(`${article.title}`)
        idArr.push(`${article.id}`)

        textArr.push(`${article.content_md.replace(/[#*_`]/g, '')}`)

    }

    for (let i = 0; i < titlesArr.length; i++){
        keyboard.push([{
            text: titlesArr[i],
            callback_data: idArr[i]
        }])
    }

    const options = {
        reply_markup: JSON.stringify({
            inline_keyboard: keyboard
        })
    };

    await bot.sendMessage(chatId, 'Выберите раздел, который вас интересует', options)
    
    
    
}

async function parseContacts(chatId) {

    await login();

    const response = await fetchCookie('https://codeak.ru/api/contacts')

    const contacts = await response.json()

    const contactsArr = [];

    for (let i of contacts){

        if (i.phone_number !== null) {
            contactsArr.push(`<b>${i.username} ${i.lastname}</b>\n${i.about}\n\nпочта: ${i.email}\nтелефон: ${i.phone_number}\n\n<b>tg: @${i.telegramm}</b>\n\n-----------------------------------------------\n`)
        } 
        else {
            contactsArr.push(`<b>${i.username} ${i.lastname}</b>\n${i.about}\n\nпочта: ${i.email}\n\n<b>tg: @${i.telegramm}</b>\n\n-----------------------------------------------\n`)
        }

    }

    
    await bot.sendMessage(chatId, contactsArr.join('\n'), {
        parse_mode: 'HTML'
    })


    

    
}

connectDB();
start();


