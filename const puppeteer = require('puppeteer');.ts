const puppeteer = require('puppeteer');
const path = require('path');
const readline = require('readline');

// Espera a que el usuario presione ENTER para cerrar el navegador
const waitForKey = () => {
  return new Promise(resolve => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question('\n🔘 Presiona ENTER para cerrar el navegador y finalizar...', () => {
      rl.close();
      resolve();
    });
  });
};

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ['--start-maximized']
  });

  const page = await browser.newPage();

  // 1. Ir al sitio principal
  await page.goto('https://the-internet.herokuapp.com');
  await new Promise(resolve => setTimeout(resolve, 1000));
  await page.screenshot({ path: '01-home.png' });

  const title = await page.title();
  console.log('🔍 Título:', title);

  // 2. Login fallido
  await page.click('a[href="/login"]');
  await page.waitForSelector('input[name="username"]');
  await page.type('#username', 'fakeuser');
  await page.type('#password', 'fakepass');
  await page.click('button[type="submit"]');
  await page.waitForSelector('#flash');
  await page.screenshot({ path: '02-login-fallido.png' });

  // 3. Login correcto
  await page.type('#username', 'tomsmith', { delay: 100 });
  await page.type('#password', 'SuperSecretPassword!', { delay: 100 });
  await page.click('button[type="submit"]');
  await page.waitForSelector('div.flash.success');
  await page.screenshot({ path: '03-login-exitoso.png' });

  // 4. Logout
  await page.click('a[href="/logout"]');
  await page.waitForSelector('#flash');
  await page.screenshot({ path: '04-logout.png' });

  // 5. Checkbox
  await page.goto('https://the-internet.herokuapp.com/checkboxes');
  const checkboxes = await page.$$('input[type="checkbox"]');
  for (const checkbox of checkboxes) {
    await checkbox.click();
  }
  await page.screenshot({ path: '05-checkboxes.png' });

  // 6. Dropdown
  await page.goto('https://the-internet.herokuapp.com/dropdown');
  await page.select('#dropdown', '2'); // Selecciona Option 2
  await page.screenshot({ path: '06-dropdown.png' });

  // 7. JavaScript Alerts
  await page.goto('https://the-internet.herokuapp.com/javascript_alerts');

  // Alert simple
  page.once('dialog', async dialog => {
    console.log('⚠️ Alert:', dialog.message());
    await dialog.accept();
  });
  await page.click('button[onclick="jsAlert()"]');
  await new Promise(resolve => setTimeout(resolve, 500));
  await page.screenshot({ path: '07-jsalert.png' });

  // Confirm (cancelar)
  page.once('dialog', async dialog => {
    console.log('⚠️ Confirm:', dialog.message());
    await dialog.dismiss(); // cancelar confirm
  });
  await page.click('button[onclick="jsConfirm()"]');
  await new Promise(resolve => setTimeout(resolve, 500));

  // Prompt (ingresar texto)
  page.once('dialog', async dialog => {
    console.log('⚠️ Prompt:', dialog.message());
    await dialog.accept('Hola Mundo'); // ingresar texto en prompt
  });
  await page.click('button[onclick="jsPrompt()"]');
  await new Promise(resolve => setTimeout(resolve, 500));
  await page.screenshot({ path: '08-js-prompt.png' });

  // 8. Dynamic Loading
  await page.goto('https://the-internet.herokuapp.com/dynamic_loading/1');
  await page.click('#start button');
  await page.waitForSelector('#finish h4', { timeout: 10000 });
  await page.screenshot({ path: '09-dynamic-loading.png' });

  // 9. File Upload
  await page.goto('https://the-internet.herokuapp.com/upload');
  const filePath = path.relative(process.cwd(), 'archivo_prueba.txt'); // Asegúrate que exista
  const fileInput = await page.$('input[type="file"]');
  await fileInput.uploadFile(filePath);
  await page.click('#file-submit');
  await page.waitForSelector('h3');
  await page.screenshot({ path: '10-file-upload.png' });

  // 10. File Download (simula hacer clic en un archivo)
  await page.goto('https://the-internet.herokuapp.com/download');
  const link = await page.$('div.example a');
  if (link) {
    const href = await page.evaluate(el => el.href, link);
    console.log('⬇️ Link de descarga:', href);
  }
  await page.screenshot({ path: '11-download.png' });

  // 11. Exit Intent
  await page.goto('https://the-internet.herokuapp.com/exit_intent');
  await page.mouse.move(500, 0); // mueve el mouse hacia fuera
  await page.waitForSelector('.modal', { timeout: 5000 }).catch(() => console.log('❌ No se mostró modal'));
  await page.screenshot({ path: '12-exit-intent.png' });

  // Espera hasta que presiones ENTER
  await waitForKey();

  await browser.close();
})();
