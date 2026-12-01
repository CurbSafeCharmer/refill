import "core-js/stable";

import { createApp } from 'vue';
const app = createApp(App);

// == Configurations ==
app.config.globalProperties.$config = staticConfig;

// == Imports ==
import { createRouter, createWebHistory } from 'vue-router';

import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { aliases, md } from 'vuetify/iconsets/md';
import 'vuetify/styles';
import './fonts/material-icons.css';
const vuetify = createVuetify({
  components,
  directives,
  defaults: {
    VBtn: {
      style: 'text-transform: uppercase; letter-spacing: 0.0892857143em; font-size: 0.875rem; font-weight: 500;',
    },
  },
  icons: {
    defaultSet: 'md',
    aliases,
    sets: { md },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#1976D2',
        },
      },
    },
  },
});
app.use(vuetify);

// == I18N ==
import Banana from 'banana-i18n';
const banana = new Banana('en');

let req = require.context('../../../messages', false, /\.json$/);
req.keys().forEach(function(key){
  banana.load(req(key), key.replace(/\.[^/.]+$/, '').slice(2));
});
app.mixin({
  methods: {
    msg(...args) {
      return banana.i18n(...args);
    }
  }
});

import Cookies from 'js-cookie';
let ts = Cookies.get('TsIntuition_userlang');
if (ts) {
  banana.setLocale(ts);
}

// == Routing ==
import App from './App.vue';
import Index from './pages/Index.vue';
import Result from './pages/Result.vue';
import LegacyBridge from './pages/LegacyBridge.vue';
import PageNotFound from './pages/PageNotFound.vue';

const routes = [
  { path: '/', component: Index },
  { path: '/result/:taskName/:taskId', component: Result },
  { path: '/result.php', component: LegacyBridge },
  { path: '/:pathMatch(.*)*', component: PageNotFound }
];

const router = createRouter({
  history: createWebHistory(staticConfig.publicPath),
  routes: routes,
});
app.use(router);

window.app = app.mount('#app');

