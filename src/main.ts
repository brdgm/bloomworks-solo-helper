import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedState from 'pinia-plugin-persistedstate'
import router from './router'
import i18n from './i18n'
import App from './App.vue'
import { useStateStore } from './store/state'
import { name } from '@/../package.json'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'

const pinia = createPinia()
  .use(piniaPluginPersistedState)

const app = createApp(App)
  .use(pinia)

// a game persisted with the obsolete solo mode cannot be continued - reset it and start on the home screen
if (useStateStore().resetOutdatedState()) {
  localStorage.removeItem(`${name}.route`)
}

app
  .use(router)
  .use(i18n)
  .mount('#app')
