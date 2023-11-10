/* eslint-disable */
import Vue from 'vue'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import router from './router'
import store from './store'
import './plugins/base'


Vue.config.productionTip = false


router.beforeEach((to, from, next) => {
    // redirect to login page if not logged in and trying to access a restricted page
    const publicPages = ['/login'];
    const authRequired = !publicPages.includes(to.path);
    const loggedIn = localStorage.getItem('token');
    if (to.path == '/login' && loggedIn) {
        return next(from.path)
    }
    if (authRequired && !loggedIn) {
        return next('/login');
    }
    next();
})

new Vue({
    vuetify,
    store,
    router,
    render: h => h(App)
}).$mount('#app')
