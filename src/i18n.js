import { createI18n } from 'vue-i18n';

const messages = {
    zh_cn: {
        login: {
            title: '系统登录',
            username: '请输入用户名',
            password: '请输入密码',
            login: '登 录',
            inputUsername: '请输入用户名',
            inputPassword: '请输入密码',
        },
        action: {
            reset: '重 置',
            add: '新增',
            edit: '编辑',
            delete: '删除',
            search: '搜索',
            save: '保存',
            cancel: '取消',
            confirm: '确定',
            export: '导出',
            batchDelete: '批量删除',
        },
        common: {
            success: '成功',
            fail: '失败',
            warning: '警告',
            confirm: '确认',
            cancel: '取消',
            operation: '操作',
            status: '状态',
            createTime: '创建时间',
            updateTime: '更新时间',
            remark: '备注',
        },
    },
    en: {
        login: {
            title: 'System Login',
            username: 'Username',
            password: 'Password',
            login: 'Login',
            inputUsername: 'Please enter username',
            inputPassword: 'Please enter password',
        },
        action: {
            reset: 'Reset',
            add: 'Add',
            edit: 'Edit',
            delete: 'Delete',
            search: 'Search',
            save: 'Save',
            cancel: 'Cancel',
            confirm: 'Confirm',
            export: 'Export',
            batchDelete: 'Batch Delete',
        },
        common: {
            success: 'Success',
            fail: 'Fail',
            warning: 'Warning',
            confirm: 'Confirm',
            cancel: 'Cancel',
            operation: 'Operation',
            status: 'Status',
            createTime: 'Create Time',
            updateTime: 'Update Time',
            remark: 'Remark',
        },
    },
};

const savedLocale = localStorage.getItem('locale') || 'zh_cn';

const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: savedLocale,
    fallbackLocale: 'zh_cn',
    messages,
});

export default i18n;
