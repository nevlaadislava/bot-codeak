// const { fsync } = require('fs');
const fs = require('fs');
const TelegramApi = require('node-telegram-bot-api');
const { keyboard } = require('telegraf/markup');

const token = '8736040050:AAElCIrQPsye2pyy6VIdRUswACmQNwsElDY';

const bot = new TelegramApi(token, {
    polling:{
        interval: 300,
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

        if (text === '/menu'){
            return bot.sendMessage(chatId, 'Выберите вариант, который вас интересует', {
                reply_markup: {
                    keyboard: [
                        ['Мероприятия', 'Курсы'],
                        ['Контакты'],
                        ['Закрыть меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        if (text === 'Контакты') {
            return bot.sendMessage(chatId, 'Выберите нужный контакт',{
                reply_markup: {
                    keyboard: [
                        ['CEO - Корнюшин Андрей', 'CTO - Ферштадт Кирилл'],
                        ['Тишунин Кирилл', 'Лутцев Данила', 'Кулаго Савелий'],
                        ['Вернуться в главное меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        if (text === 'CEO - Корнюшин Андрей' || text === 'CTO - Ферштадт Кирилл' || text === 'Тишунин Кирилл' || text === 'Лутцев Данила' || text === 'Кулаго Савелий') {
            return contacts(chatId, text);
        }

        if (text === 'Курсы') {
            return bot.sendMessage(chatId, 'Выберите раздел, который вас интересует, и изучайте материалы в удобном формате.',{
                reply_markup: {
                inline_keyboard: [
                    [{text: 'JavaScript', url:'https://codeak.ru/courses/19'}, {text: 'Основы ООП и принципы SOLID', url:'https://codeak.ru/courses/21'}],
                    [{text: 'Язык GO', url: 'https://codeak.ru/courses/24'}, {text: "Алгоритмы и структуры данных", url:'https://codeak.ru/courses/15'}],
                    [{text: 'Слепая печать', url: 'https://codeak.ru/courses/17'}, {text: "Git", url:'https://codeak.ru/courses/13'}]
                ] 
            }
            })
        }

        if (text === 'Вернуться в главное меню') {
            return bot.sendMessage(chatId, 'Выберите вариант, который вас интересует', {
                reply_markup: {
                    keyboard: [
                        ['Мероприятия', 'Курсы'],
                        ['Контакты'],
                        ['Закрыть меню']
                    ],
                    resize_keyboard: true
                }
            })
        }

        if (text === 'Закрыть меню') {
            return bot.sendMessage(chatId, 'Меню закрыто', {
                reply_markup: {
                    remove_keyboard: true 
                }
            })
        }

        return bot.sendMessage(chatId, 'Я тебя не понимаю, попробуй еще раз!')
    })
}

const contacts = (chatId, person) => {
    const personId = {
        'CEO - Корнюшин Андрей': {
            username: 'CEO - Корнюшин Андрей',
            email: 'andrey.kornyushin2022@gmail.com',
            phone: '+79990314500',
            tgName: '@AndewStark'
        },
        'CTO - Ферштадт Кирилл': {
            username: 'CTO - Ферштадт Кирилл',
            email: 'fershtadt.kirill@gmail.com',
            phone: '+79818560076',
            tgName: '@Phaum'
        },
        'Тишунин Кирилл': {
            username: 'Тишунин Кирилл',
            email: 'kirill30052004@gmail.com',
            phone: '+79372699957',
            tgName: '@KiryxaT'
        },
        'Лутцев Данила': {
            username: 'Лутцев Данила',
            email: 'danila.luti@gmail.com',
            tgName: '@lLULCl'
        },
        'Кулаго Савелий': {
            username: 'Кулаго Савелий',
            email: 'choocha@disr.it',
            phone: '+79818559395',
            tgName: '@krematorial'
        }
    }

    for (let keys in personId){
        if (keys === person){
            if (personId[keys].phone === undefined){
                bot.sendMessage(chatId, `<b>${personId[keys].username}</b>\n\nemail: ${personId[keys].email}\n\n<b>tg: ${personId[keys].tgName}</b>`, {
                parse_mode: 'HTML'
            })
            }
            else {
                bot.sendMessage(chatId, `<b>${personId[keys].username}</b>\n\nemail: ${personId[keys].email}\nphone: ${personId[keys].phone}\n\n<b>tg: ${personId[keys].tgName}</b>`, {
                parse_mode: 'HTML'
            })}
        }
    }
}

start();


