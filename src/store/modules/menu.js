export default {
    state: {
        navTree: [],
    },
    mutations: {
        SET_NAV_TREE(state, tree) {
            state.navTree = tree;
        },
    },
    actions: {
        setNavTree({ commit }, tree) {
            commit('SET_NAV_TREE', tree);
        },
    },
};
