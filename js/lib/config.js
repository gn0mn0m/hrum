window.KUKING_CONFIG = {
  version: '5.0.0',
  // Адрес сервера. Пусто — тот же сервер, с которого открыто приложение (location.origin):
  // фронтенд и API раздаёт один Caddy на российском VPS (deploy/), адреса /auth/v1, /rest/v1, /functions/v1.
  // Если API на другом адресе — впиши его сюда полностью, без слеша в конце.
  supabaseUrl: '',
  // Бесплатный режим: на GitHub Pages и локально сервера нет — всё хранится в браузере (книга, план, покупки, оценки).
  // Вход, синхронизация и нейросеть выключены. Чтобы вернуть свой сервер, впиши его адрес в supabaseUrl.
  staticOnly: true,
  supabaseAnonKey: 'static' // публичный ключ; свой сервер его не проверяет, но store.js ждёт непустое значение
};
(function (c) {
  // store.js, ai.js и social.js читают supabaseUrl после этого файла — подставляем адрес до них
  if (c.supabaseUrl) return;
  var stat = c.staticOnly || /\.github\.io$/.test(location.hostname) || location.protocol === 'file:';
  c.supabaseUrl = stat ? '' : location.origin; // пустой адрес = без сервера, store.js не включается
})(window.KUKING_CONFIG);
