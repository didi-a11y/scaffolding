export default {
    state: {
        mainTabs: [],
        mainActiveTab: null,
    },
    mutations: {
        SET_MAIN_TABS(state, tabs) {
            state.mainTabs = tabs;
        },
        SET_MAIN_ACTIVE_TAB(state, tab) {
            state.mainActiveTab = tab;
        },
    },
    actions: {
        updateMainTabs({ commit }, tabs) {
            commit('SET_MAIN_TABS', tabs);
        },
        updateMainActiveTab({ commit }, tab) {
            commit('SET_MAIN_ACTIVE_TAB', tab);
        },
    },
};
