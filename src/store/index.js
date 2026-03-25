import { createStore } from 'vuex';
import app from './modules/app.js';
import menu from './modules/menu.js';
import tab from './modules/tab.js';

const store = createStore({
    state: {
        loginUser: null,
    },
    mutations: {
        SET_LOGIN_USER(state, user) {
            state.loginUser = user;
        },
    },
    actions: {
        setLoginUser({ commit }, user) {
            commit('SET_LOGIN_USER', user);
        },
    },
    modules: {
        app,
        menu,
        tab,
    },
});

export default store;
