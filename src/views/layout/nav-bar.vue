<template>
    <div
        :class="['menu-bar-container', { collapse }]"
        :style="{ background: themeColor, width: collapse ? '65px' : '200px' }"
    >
        <!-- logo -->
        <div class="logo" @click="$router.push('/')">
            <el-icon v-if="collapse" :size="32" color="#ffd04b"><Promotion /></el-icon>
            <div v-else>{{ appName }}</div>
        </div>
        <!-- 导航菜单 -->
        <el-scrollbar class="menu-scrollbar">
            <el-menu
                ref="navMenu"
                :background-color="themeColor"
                :collapse="collapse"
                :collapse-transition="false"
                :unique-opened="true"
                active-text-color="#ffd04b"
                text-color="#fff"
                class="nav-menu"
                @select="selectMenu"
            >
                <menu-tree v-for="item in navTree" :key="item.id" :menu="item" />
            </el-menu>
        </el-scrollbar>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import menuTree from '@/components/common/menu-tree.vue';

export default {
    name: 'NavBar',
    components: { menuTree },
    emits: ['activeTab'],
    computed: {
        ...mapState({
            appName: (state) => state.app.appName,
            themeColor: (state) => state.app.themeColor,
            collapse: (state) => state.app.collapse,
            navTree: (state) => state.menu.navTree,
            mainTabs: (state) => state.tab.mainTabs,
            mainActiveTab: (state) => state.tab.mainActiveTab,
        }),
    },
    watch: {
        $route: 'openTab',
    },
    mounted() {
        this.openTab(this.$route);
    },
    methods: {
        selectMenu() {},
        openTab(route) {
            if (!route.meta || !route.meta.title) return;
            let _activeTab = this.mainTabs.find((item) => item.name === route.meta.title);
            if (!_activeTab) {
                _activeTab = {
                    name: route.meta.title,
                    path: route.path,
                    icon: route.meta.icon || '',
                    closable: route.path !== '/dashboard',
                };
                const _mainTabs = this.mainTabs.concat(_activeTab);
                this.$store.dispatch('updateMainTabs', _mainTabs);
            }
            this.$store.dispatch('updateMainActiveTab', _activeTab);
            this.$emit('activeTab', _activeTab.name);
        },
    },
};
</script>

<style scoped lang="scss">
.menu-bar-container {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 1020;
    width: 200px;
    transition: width 0.2s;
    display: flex;
    flex-direction: column;
    background: #222;
    &.collapse {
        width: 65px;
    }
    .logo {
        height: 60px;
        line-height: 60px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        div {
            font-size: 25px;
            color: white;
            text-align: center;
        }
    }
    .menu-scrollbar {
        flex: 1;
        overflow: hidden;
    }
    .nav-menu {
        flex: 1;
        border-right: none;
        background: transparent;
        .el-menu {
            background: transparent;
        }
    }
}
</style>
