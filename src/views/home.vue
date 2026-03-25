<template>
    <div class="container">
        <!-- 导航菜单栏 -->
        <nav-bar @active-tab="setActiveTab" />
        <!-- 头部区域 -->
        <head-bar />
        <!-- 主内容区域 -->
        <main-content :active-tab-name="activeTabName" />
    </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import headBar from '@/views/layout/head-bar.vue';
import navBar from '@/views/layout/nav-bar.vue';
import mainContent from '@/views/layout/main-content.vue';
import mockApi from '@/mock/index.js';

export default {
    name: 'Home',
    components: { headBar, navBar, mainContent },
    data() {
        return {
            activeTabName: '',
        };
    },
    computed: {
        ...mapState(['loginUser']),
    },
    async mounted() {
        // 恢复会话状态
        if (!this.loginUser) {
            const saved = sessionStorage.getItem('loginUser');
            if (saved) {
                this.$store.commit('SET_LOGIN_USER', JSON.parse(saved));
            }
        }
        await this.loadMenus();
    },
    methods: {
        ...mapActions(['setNavTree']),
        setActiveTab(name) {
            this.activeTabName = name;
        },
        async loadMenus() {
            const result = await mockApi.getNavTree();
            if (result.succeed === 1) {
                this.setNavTree(result.data);
            }
        },
    },
};
</script>

<style scoped lang="scss">
.container {
    position: absolute;
    top: 0px;
    left: 0px;
    right: 0px;
    bottom: 0px;
}
</style>
