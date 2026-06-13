const dotenv = require('dotenv').config();
const fs = require('fs');
const TelegramApi = require('node-telegram-bot-api');
const puppeteer = require('puppeteer');
// const axios = require('axios');
// const cheerio = require('cheerio');
const { keyboard } = require('telegraf/markup');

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

        else if (text === 'CEO - Корнюшин Андрей' || text === 'CTO - Ферштадт Кирилл' || text === 'Тишунин Кирилл' || text === 'Лутцев Данила' || text === 'Кулаго Савелий') {
            return contacts(chatId, text);
        }

        else if (text === 'Курсы') {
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

        else if (text === 'Новости') {
            const msgWait = await bot.sendMessage(chatId, 'Подождите пару секунд...');
            setTimeout(async () => {
                await bot.deleteMessage(chatId, msgWait.message_id);
            }, 4000)

            parse(chatId);
        }

        else if (text === 'Вернуться в главное меню') {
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

        else if (text === 'Закрыть меню') {
            return bot.sendMessage(chatId, 'Меню закрыто', {
                reply_markup: {
                    remove_keyboard: true 
                }
            })
        }

        else {
            return bot.sendMessage(chatId, 'Я тебя не понимаю, попробуй еще раз!')
        }
    })
}

// (async () => {
//     const browser = await puppeteer.launch({headless: false})
//     const page = await browser.newPage()
//     await page.goto('https://codeak.ru/news')
//     await page.screenshot({path: 'img.png'})

//     await broewser.close()
// })()

async function parse(chatId) {
    const browser = await puppeteer.launch({headless: false});
    const page = await browser.newPage()
    await page.setViewport({
        width: 1920,
        height: 1080
    });
    await page.goto('https://codeak.ru/login');
    await new Promise(resolve => setTimeout(resolve, 1000));
    await page.type('#loginoremail', process.env.EMAIL);
    await page.type('#password', process.env.PASSWORD);
    await page.click('button[type=submit]');
    await page.locator('text=Открыть новости').click();
    await new Promise(resolve => setTimeout(resolve, 1000));

    const news = await page.evaluate(() => {
        let data = [];
        let elements = document.querySelectorAll('[data-news-id]');
        
        for (let el of elements){
            let title = '';
            let text = '';
            let links = [];
            let images = [];

            let headers = el.querySelectorAll('h1, h2');
            for (let h of headers){
                title += h.innerText + '\n'
            }

            let paragraphs = el.querySelectorAll('p');
            for (let p of paragraphs){
                text += p.innerText + '\n\n'
            }

            let allLinks = el.querySelectorAll('a');
            for (let a of allLinks){
                links.push(a.getAttribute('href'));
            }

            title = title.trim();
            text = text.trim();

            data.push({title, text, links, images});
        }

        return data.slice(1,4);
    });

    for (let i in news){
        await bot.sendMessage(chatId,`<b>${news[i].title}</b>\n\n${news[i].text}`, {
            parse_mode:'HTML',
            reply_markup: {
            inline_keyboard: [
                [{text: `Переходи по ссылке для подробностей`, url:`${news[i].links}`, "icon_custom_emoji_id":"5289722755871162900"}]
            ]
        }
        })
    }

    await browser.close()
    return news;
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


