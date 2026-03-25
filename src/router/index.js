import { createRouter, createWebHistory } from 'vue-router';
import Cookies from 'js-cookie';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/login',
            name: 'login',
            component: () => import('@/views/login.vue'),
            meta: { title: '登录' },
        },
        {
            path: '/',
            name: 'home',
            component: () => import('@/views/home.vue'),
            redirect: '/dashboard',
            children: [
                {
                    path: 'dashboard',
                    name: 'dashboard',
                    component: () => import('@/views/dashboard/index.vue'),
                    meta: { title: '首页', nav: [{ name: '首页', path: '' }] },
                },
                {
                    path: 'system/user',
                    name: 'systemUser',
                    component: () => import('@/views/system/user.vue'),
                    meta: { title: '用户管理', nav: [{ name: '权限管理', path: '' }, { name: '用户管理', path: '' }] },
                },
                {
                    path: 'system/role',
                    name: 'systemRole',
                    component: () => import('@/views/system/role.vue'),
                    meta: { title: '角色管理', nav: [{ name: '权限管理', path: '' }, { name: '角色管理', path: '' }] },
                },
                {
                    path: 'system/menu',
                    name: 'systemMenu',
                    component: () => import('@/views/system/menu.vue'),
                    meta: { title: '菜单管理', nav: [{ name: '权限管理', path: '' }, { name: '菜单管理', path: '' }] },
                },
                {
                    path: 'system/dict',
                    name: 'systemDict',
                    component: () => import('@/views/system/dict.vue'),
                    meta: { title: '字典管理', nav: [{ name: '系统管理', path: '' }, { name: '字典管理', path: '' }] },
                },
                {
                    path: 'log/operation',
                    name: 'logOperation',
                    component: () => import('@/views/system/operation-log.vue'),
                    meta: { title: '操作日志', nav: [{ name: '系统管理', path: '' }, { name: '操作日志', path: '' }] },
                },
                {
                    path: 'log/login',
                    name: 'logLogin',
                    component: () => import('@/views/system/login-log.vue'),
                    meta: { title: '登录日志', nav: [{ name: '系统管理', path: '' }, { name: '登录日志', path: '' }] },
                },
            ],
        },
        {
            path: '/404',
            name: 'notFound',
            component: () => import('@/views/NotFound.vue'),
            meta: { title: '404' },
        },
        {
            path: '/:pathMatch(.*)*',
            redirect: '/404',
        },
    ],
});

// 路由守卫
router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.title) {
        document.title = `${to.meta.title} - 后台管理系统`;
    }

    if (to.path === '/login') {
        return next();
    }

    const token = Cookies.get('token');
    const savedUser = sessionStorage.getItem('loginUser');
    if (!token && !savedUser) {
        return next('/login');
    }

    next();
});

export default router;
