import Vue from 'vue';
import Vuetify from 'vuetify/lib';
import '@/scss/vuetify/overrides.scss'
Vue.use(Vuetify);

const theme = {
  primary: '#673AB7',
  info: '#5E35B1',
  success: '#8E24AA',
  accent: '#FF4081',
  default: '#512DA8'

}

export default new Vuetify({
  theme: {
    themes: {
      dark: theme,
      light: theme,
    },
  }
});
