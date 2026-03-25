<template>
    <div
        :class="collapse ? 'position-collapse-left' : 'position-left'"
        :style="{ background: themeColor }"
        class="headbar"
    >
        <!-- 导航收缩 -->
        <el-icon class="square-icon" @click="onCollapse">
            <hamburger :is-active="collapse" />
        </el-icon>
        <!-- 工具栏 -->
        <div class="headbar-right">
            <!-- 语言切换 -->
            <el-popover placement="bottom-start" trigger="click">
                <template #reference>
                    <el-icon class="square-icon" :size="24">
                        <Operation />
                    </el-icon>
                </template>
                <ul class="lang-list">
                    <li @click="changeLanguage('zh_cn')">中文</li>
                    <li @click="changeLanguage('en')">English</li>
                </ul>
            </el-popover>
            <!-- 用户信息 -->
            <el-popover placement="bottom-end" :width="280" trigger="click">
                <template #reference>
                    <span class="user-info">
                        {{ loginUser?.realName || loginUser?.username || '用户' }}
                        <el-avatar :size="36" :icon="UserFilled" style="margin-left: 8px" />
                    </span>
                </template>
                <div class="personal-panel">
                    <div class="panel-header">
                        <el-avatar :size="48" :icon="UserFilled" />
                        <div class="panel-info">
                            <div class="panel-name">{{ loginUser?.realName || '用户' }}</div>
                            <div class="panel-role">{{ loginUser?.roleName || '未知角色' }}</div>
                        </div>
                    </div>
                    <el-divider />
                    <el-button type="danger" style="width: 100%" @click="logout">
                        <el-icon><SwitchButton /></el-icon>
                        退出登录
                    </el-button>
                </div>
            </el-popover>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { markRaw } from 'vue';
import { UserFilled } from '@element-plus/icons-vue';
import hamburger from '@/components/common/hamburger.vue';
import Cookies from 'js-cookie';

export default {
    name: 'HeadBar',
    components: { hamburger },
    data() {
        return {
            UserFilled: markRaw(UserFilled),
        };
    },
    computed: {
        ...mapState({
            loginUser: (state) => state.loginUser,
            themeColor: (state) => state.app.themeColor,
            collapse: (state) => state.app.collapse,
        }),
    },
    methods: {
        onCollapse() {
            this.$store.commit('TOGGLE_COLLAPSE');
        },
        changeLanguage(lang) {
            this.$i18n.locale = lang;
            localStorage.setItem('locale', lang);
        },
        logout() {
            Cookies.remove('token');
            sessionStorage.clear();
            this.$store.commit('SET_LOGIN_USER', null);
            this.$router.push('/login');
        },
    },
};
</script>

<style scoped lang="scss">
.headbar {
    position: fixed;
    display: flex;
    justify-content: space-between;
    align-items: center;
    top: 0;
    right: 0;
    z-index: 1030;
    height: 60px;
    line-height: 60px;
    border-color: rgba(180, 190, 190, 0.8);
    border-left-width: 1px;
    border-left-style: solid;
}
.square-icon {
    margin: 0 20px;
    font-size: 24px;
    cursor: pointer;
    color: #fff;

    &:focus {
        outline: none;
        box-shadow: none;
    }
}
.headbar-right {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 20px;
    gap: 8px;
}
.lang-list {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0;
    margin: 0;
    font-size: 14px;
    li {
        cursor: pointer;
        &:hover {
            border-bottom: 1px solid #b0d6ce4d;
        }
    }
}
.user-info {
    font-size: 18px;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
}
.personal-panel {
    .panel-header {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .panel-name {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
    }
    .panel-role {
        font-size: 13px;
        color: #909399;
        margin-top: 4px;
    }
    :deep(.el-divider) {
        margin: 16px 0;
    }
}
.position-left {
    left: 200px;
}
.position-collapse-left {
    left: 65px;
}
</style>
