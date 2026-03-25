<template>
    <div
        id="main-container"
        :class="collapse ? 'position-collapse-left' : 'position-left'"
        class="main-container"
    >
        <!-- 标签栏 -->
        <div :class="collapse ? 'position-collapse-left' : 'position-left'" class="main-tabs">
            <el-tabs v-model="currTabName" @tab-click="clickTab" @tab-remove="removeTab">
                <el-tab-pane
                    v-for="item in mainTabs"
                    :key="item.name"
                    :closable="item.closable"
                    :label="item.name"
                    :name="item.name"
                >
                    <template #label>
                        <span>
                            <el-icon v-if="item.icon" style="vertical-align: middle; margin-right: 2px">
                                <component :is="item.icon" />
                            </el-icon>
                            {{ item.name }}
                        </span>
                    </template>
                </el-tab-pane>
            </el-tabs>

            <el-dropdown :show-timeout="0">
                <el-icon :size="20" style="cursor: pointer; color: #606266"><More /></el-icon>
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item @click="closeCurrentTab">
                            <el-icon><CircleClose /></el-icon>
                            关闭当前
                        </el-dropdown-item>
                        <el-dropdown-item @click="closeOtherTabs">
                            <el-icon><FolderRemove /></el-icon>
                            关闭其它
                        </el-dropdown-item>
                        <el-dropdown-item @click="closeAllTabs">
                            <el-icon><FolderDelete /></el-icon>
                            全部关闭
                        </el-dropdown-item>
                        <el-dropdown-item divided @click="refreshCurrentTab">
                            <el-icon><RefreshRight /></el-icon>
                            刷新当前
                        </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>

        <!-- 主内容区域 -->
        <div class="main-content">
            <router-view v-if="isRouterAlive" v-slot="{ Component }">
                <keep-alive>
                    <transition mode="out-in" name="fade">
                        <component :is="Component" />
                    </transition>
                </keep-alive>
            </router-view>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
    name: 'MainContent',
    provide() {
        return {
            reload: this.reload,
        };
    },
    props: {
        activeTabName: {
            type: String,
            default: '',
        },
    },
    data() {
        return {
            isRouterAlive: true,
            currTabName: this.activeTabName,
        };
    },
    computed: {
        ...mapState({
            themeColor: (state) => state.app.themeColor,
            collapse: (state) => state.app.collapse,
            mainTabs: (state) => state.tab.mainTabs,
            mainActiveTab: (state) => state.tab.mainActiveTab,
        }),
    },
    watch: {
        activeTabName(val) {
            this.$nextTick(() => {
                this.currTabName = val;
            });
        },
    },
    methods: {
        reload() {
            this.isRouterAlive = false;
            this.$nextTick(() => {
                this.isRouterAlive = true;
            });
        },
        clickTab(tab) {
            const currTab = this.mainTabs.find((item) => item.name === tab.props.name);
            if (currTab) {
                this.$router.push({ path: currTab.path });
                this.$store.dispatch('updateMainActiveTab', currTab);
            }
        },
        removeTab(tabName) {
            const _mainTabs = this.mainTabs.filter((item) => item.name !== tabName);
            this.$store.dispatch('updateMainTabs', _mainTabs);
            if (_mainTabs.length > 0) {
                if (tabName === this.mainActiveTab?.name) {
                    const last = _mainTabs[_mainTabs.length - 1];
                    this.$router.push({ path: last.path });
                    this.$store.dispatch('updateMainActiveTab', last);
                }
            } else {
                this.$router.push('/');
            }
        },
        closeCurrentTab() {
            if (this.mainActiveTab?.closable) {
                this.removeTab(this.mainActiveTab.name);
            }
        },
        closeOtherTabs() {
            const _mainTabs = this.mainTabs.filter(
                (item) => item.name === this.mainActiveTab?.name || item.closable === false
            );
            this.$store.dispatch('updateMainTabs', _mainTabs);
        },
        closeAllTabs() {
            const _mainTabs = this.mainTabs.filter((item) => item.closable === false);
            this.$store.dispatch('updateMainTabs', _mainTabs);
            if (_mainTabs.length > 0) {
                const last = _mainTabs[_mainTabs.length - 1];
                this.$router.push({ path: last.path });
                this.$store.dispatch('updateMainActiveTab', last);
            } else {
                this.$router.push('/');
            }
        },
        refreshCurrentTab() {
            this.isRouterAlive = false;
            this.$nextTick(() => {
                this.isRouterAlive = true;
            });
        },
    },
};
</script>

<style scoped lang="scss">
.main-container {
    padding: 0 5px 5px;
    position: absolute;
    top: 60px;
    left: 1px;
    right: 1px;
    bottom: 0px;
    .main-tabs {
        position: fixed;
        top: 60px;
        right: 1px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #ccc;
        padding: 0 20px;
        background: #fff;
        z-index: 1010;
        .el-tabs {
            max-width: 80%;
        }
        :deep(.el-tabs__header) {
            padding: 0 10px;
            margin: 0;
        }
        .el-dropdown {
            cursor: pointer;
        }
    }
    .main-content {
        position: absolute;
        top: 45px;
        left: 5px;
        right: 5px;
        bottom: 5px;
        padding: 5px;
        overflow-y: auto;
    }
}
.position-left {
    left: 200px;
}
.position-collapse-left {
    left: 65px;
}
.fade-enter-active {
    transition: all 0.5s;
}
.fade-leave-active {
    transition: all 0.25s;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
