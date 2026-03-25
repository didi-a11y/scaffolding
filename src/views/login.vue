<template>
    <div class="login-page">
        <!-- 浮动登录卡片 -->
        <div class="login-card">
            <div class="card-header">
                <el-icon :size="28" color="#409eff"><Promotion /></el-icon>
                <h2 class="card-title">后台管理系统</h2>
            </div>
            <el-form
                ref="loginFormRef"
                :model="loginForm"
                :rules="fieldRules"
                size="large"
                class="login-form"
                @keyup.enter="handleLogin"
            >
                <el-form-item prop="username">
                    <el-input v-model="loginForm.username" placeholder="账号" />
                </el-form-item>
                <el-form-item prop="password">
                    <el-input
                        v-model="loginForm.password"
                        placeholder="密码"
                        type="password"
                        show-password
                    />
                </el-form-item>
                <el-form-item>
                    <el-button
                        type="primary"
                        class="login-btn"
                        :loading="loading"
                        @click="handleLogin"
                    >
                        登录
                    </el-button>
                </el-form-item>
            </el-form>
            <div class="demo-hint">
                <span
                    v-for="account in demoAccounts"
                    :key="account.username"
                    class="demo-link"
                    @click="fillAccount(account)"
                >
                    {{ account.label }}
                </span>
            </div>
        </div>
    </div>
</template>

<script>
import { mapActions } from 'vuex';
import { markRaw } from 'vue';
import { User, Lock, Promotion } from '@element-plus/icons-vue';
import Cookies from 'js-cookie';
import mockApi from '@/mock/index.js';

export default {
    name: 'Login',
    components: { Promotion },
    data() {
        return {
            loading: false,
            loginForm: {
                username: 'admin',
                password: '111111',
            },
            demoAccounts: [
                { username: 'admin', password: '111111', label: '管理员' },
                { username: 'editor', password: '111111', label: '编辑员' },
                { username: 'viewer', password: '111111', label: '只读用户' },
            ],
        };
    },
    computed: {
        fieldRules() {
            return {
                username: [{ required: true, message: this.$t('login.inputUsername'), trigger: 'blur' }],
                password: [{ required: true, message: this.$t('login.inputPassword'), trigger: 'blur' }],
            };
        },
    },
    methods: {
        ...mapActions(['setLoginUser']),
        async handleLogin() {
            try {
                await this.$refs.loginFormRef.validate();
            } catch {
                return;
            }

            this.loading = true;
            try {
                const result = await mockApi.login(this.loginForm);
                if (result.succeed === 1) {
                    const user = result.data;
                    Cookies.set('token', user.token);
                    sessionStorage.setItem('loginUser', JSON.stringify(user));
                    this.setLoginUser(user);

                    const permResult = await mockApi.getPermissions(user.id);
                    if (permResult.succeed === 1) {
                        user.perms = permResult.data;
                        this.setLoginUser(user);
                        sessionStorage.setItem('loginUser', JSON.stringify(user));
                    }

                    this.$router.push('/');
                } else {
                    this.$notify({ title: '登录失败', message: result.description, type: 'error' });
                }
            } catch (err) {
                this.$notify({ title: '错误', message: err.message, type: 'error' });
            } finally {
                this.loading = false;
            }
        },
        fillAccount(account) {
            this.loginForm.username = account.username;
            this.loginForm.password = account.password;
        },
    },
};
</script>

<style lang="scss" scoped>
.login-page {
    height: 100vh;
    width: 100vw;
    overflow: hidden;
    background: url('https://sdk.fjelwkd.xyz/themes/admin_simpleboot3/public/assets/images/login/qjimg.gif') center/cover no-repeat;
    display: flex;
    align-items: center;
    justify-content: center;
    padding-right: 10%;
}

.login-card {
    width: 400px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    padding: 48px 40px 36px;
    margin-left: auto;
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-bottom: 36px;
}

.card-title {
    font-size: 22px;
    font-weight: 600;
    color: #1a1a2e;
    margin: 0;
}

.login-form {
    :deep(.el-form-item) {
        margin-bottom: 22px;
    }

    :deep(.el-input__wrapper) {
        border-radius: 4px;
        box-shadow: 0 0 0 1px #dcdfe6 inset;
        background: #f7f8fa;
        padding: 4px 12px;

        &:hover {
            box-shadow: 0 0 0 1px #c0c4cc inset;
        }

        &.is-focus {
            box-shadow: 0 0 0 1px #409eff inset;
            background: #fff;
        }
    }
}

.login-btn {
    width: 100%;
    border-radius: 4px;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: 2px;
}

.demo-hint {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-top: 12px;
    padding-top: 16px;
    border-top: 1px solid #f0f0f0;
}

.demo-link {
    font-size: 12px;
    color: #909399;
    cursor: pointer;
    transition: color 0.2s;

    &:hover {
        color: #409eff;
    }
}

@media (max-width: 768px) {
    .login-page {
        padding: 20px;
        justify-content: center;
    }

    .login-card {
        width: 100%;
        max-width: 400px;
        margin-left: 0;
        padding: 36px 24px 28px;
    }
}
</style>
