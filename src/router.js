import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

export default new Router({
    mode: 'hash',
    base: process.env.BASE_URL,
    routes: [
        {
            path: '/',
            redirect: 'client',
            component: () => import('@/layouts/Layout'),
            children: [
                {
                    name: 'Client',
                    path: 'client',
                    component: () => import('@/views/pages/Client'),
                },
                {
                    name: 'Accounts',
                    path: 'accounts',
                    component: () => import('@/views/pages/Account'),
                }
            ]
        },
        {
            path: '/login',
            component: () => import('@/layouts/Login'),
        }

    ],
})

