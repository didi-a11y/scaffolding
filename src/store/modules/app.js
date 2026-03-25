export default {
    state: {
        appName: '后台管理系统',
        themeColor: '#131214',
        collapse: false,
    },
    mutations: {
        SET_THEME_COLOR(state, color) {
            state.themeColor = color;
        },
        SET_COLLAPSE(state, collapse) {
            state.collapse = collapse;
        },
        TOGGLE_COLLAPSE(state) {
            state.collapse = !state.collapse;
        },
    },
    actions: {
        setThemeColor({ commit }, color) {
            commit('SET_THEME_COLOR', color);
        },
        toggleCollapse({ commit }) {
            commit('TOGGLE_COLLAPSE');
        },
    },
};
