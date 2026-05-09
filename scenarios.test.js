const puppeteer = require('puppeteer');

// Даємо трохи більше часу на виконання всіх тестів
jest.setTimeout(30000);

describe('Реалізація користувацьких сценаріїв для The Internet Herokuapp', () => {
    let browser;
    let page;
    const baseUrl = 'http://the-internet.herokuapp.com';

    beforeAll(async () => {
        // headless: false дозволяє бачити, як відкривається браузер і виконуються дії
        browser = await puppeteer.launch({ headless: false });
    });

    beforeEach(async () => {
        page = await browser.newPage();
    });

    afterEach(async () => {
        await page.close();
    });

    afterAll(async () => {
        await browser.close();
    });

    // --- СЦЕНАРІЙ 1 ---
    test('Сценарій 1: Успішна авторизація користувача', async () => {
        await page.goto(`${baseUrl}/login`, { waitUntil: 'networkidle2' });
        
        // Вводимо тестові логін та пароль
        await page.type('#username', 'tomsmith');
        await page.type('#password', 'SuperSecretPassword!');
        
        // Натискаємо кнопку входу
        await page.click('button[type="submit"]');

        // Очікуємо появи повідомлення про успішний вхід
        await page.waitForSelector('.flash.success');
        
        // Перевіряємо текст повідомлення
        const successText = await page.$eval('.flash.success', el => el.innerText);
        expect(successText).toContain('You logged into a secure area!');
    });

    // --- СЦЕНАРІЙ 2 ---
    test('Сценарій 2: Додавання та видалення динамічного елемента', async () => {
        await page.goto(`${baseUrl}/add_remove_elements/`, { waitUntil: 'networkidle2' });
        
        // 1. Додаємо елемент
        await page.click('button[onclick="addElement()"]');
        
        // Чекаємо, поки з'явиться кнопка Delete (вона має клас .added-manually)
        await page.waitForSelector('.added-manually');
        
        // Рахуємо кількість кнопок Delete (має бути 1)
        let buttonsCount = await page.$$eval('.added-manually', btns => btns.length);
        expect(buttonsCount).toBe(1);

        // 2. Видаляємо елемент, натиснувши на саму кнопку Delete
        await page.click('.added-manually');
        
        // Знову перевіряємо кількість (має стати 0, бо ми її видалили)
        buttonsCount = await page.$$eval('.added-manually', btns => btns.length);
        expect(buttonsCount).toBe(0);
    });

    // --- СЦЕНАРІЙ 3 ---
    test('Сценарій 3: Взаємодія з випадаючим списком (Dropdown)', async () => {
        await page.goto(`${baseUrl}/dropdown`, { waitUntil: 'networkidle2' });
        
        // Обираємо елемент за його value (Option 2 має value="2")
        await page.select('#dropdown', '2');
        
        // Перевіряємо, чи дійсно вибрано потрібний текст
        const selectedOptionText = await page.$eval('#dropdown', el => el.options[el.selectedIndex].text);
        expect(selectedOptionText).toBe('Option 2');
    });
});