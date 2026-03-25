import { users, roles, menus, dicts, operationLogs, loginLogs, dashboardStats } from './data.js';

// 模拟延迟
const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

// 统一响应格式
const success = (data, description = '操作成功') => ({
    succeed: 1,
    code: 200,
    description,
    data,
});

const fail = (description = '操作失败', code = 400) => ({
    succeed: 0,
    code,
    description,
    data: null,
});

// 分页工具（支持 offset/limit 和 page/pageSize 两种模式）
const paginate = (list, params = {}) => {
    let offset, limit;
    if (params.offset !== undefined) {
        offset = params.offset || 0;
        limit = params.limit || 9;
    } else {
        const page = params.page || 1;
        const pageSize = params.pageSize || 10;
        offset = (page - 1) * pageSize;
        limit = pageSize;
    }
    return {
        list: list.slice(offset, offset + limit),
        count: list.length,
        total: list.length,
    };
};

// ==================== Mock API ====================
export const mockApi = {
    // 登录
    async login(params) {
        await delay(300);
        const user = users.find(
            (u) => u.username === params.username && u.password === params.password
        );
        if (user) {
            const { password, ...safeUser } = user;
            return success(safeUser);
        }
        return fail('用户名或密码错误');
    },

    // 获取用户权限标识
    async getPermissions(userId) {
        await delay(100);
        const user = users.find((u) => u.id === userId);
        if (!user) return success([]);
        const role = roles.find((r) => r.id === user.roleId);
        if (!role) return success([]);
        const perms = menus
            .filter((m) => role.menuIds.includes(m.id) && m.permission)
            .map((m) => m.permission);
        return success(perms);
    },

    // 获取导航菜单树
    async getNavTree() {
        await delay(100);
        const visibleMenus = menus.filter((m) => m.isShow && m.type !== 2);
        return success(buildTree(visibleMenus));
    },

    // 获取路由树（含隐藏菜单）
    async getRouteTree() {
        await delay(100);
        const routeMenus = menus.filter((m) => m.type === 1 && m.component);
        return success(routeMenus);
    },

    // ---- 用户管理 ----
    async getUserList(params = {}) {
        await delay(200);
        let list = [...users];
        // 支持 searchKey 模式（ext-table）
        const searchKey = params.searchKey || {};
        if (searchKey.username) {
            list = list.filter((u) => u.username.includes(searchKey.username));
        }
        if (searchKey.email) {
            list = list.filter((u) => u.email && u.email.includes(searchKey.email));
        }
        if (searchKey.phone) {
            list = list.filter((u) => u.phone && u.phone.includes(searchKey.phone));
        }
        // 兼容旧模式
        if (params.username) {
            list = list.filter((u) => u.username.includes(params.username));
        }
        if (params.status !== undefined && params.status !== '') {
            list = list.filter((u) => u.status === Number(params.status));
        }
        // 添加角色名
        list = list.map((u) => {
            const role = roles.find((r) => r.id === u.roleId);
            return {
                ...u,
                roleName: role ? role.name : '',
                roleNames: role ? role.name : '',
                roleIds: role ? [role.id] : [],
            };
        });
        return success(paginate(list, params));
    },

    async saveUser(data) {
        await delay(200);
        if (!data.id) {
            data.id = users.length + 1;
        }
        return success(data, data.id ? '更新成功' : '新增成功');
    },

    async deleteUser(id) {
        await delay(200);
        return success(null, '删除成功');
    },

    async resetPassword(id) {
        await delay(200);
        return success(null, '密码已重置为 111111');
    },

    // ---- 角色管理 ----
    async getRoleList(params = {}) {
        await delay(200);
        let list = [...roles];
        const searchKey = params.searchKey || {};
        if (searchKey.name) {
            list = list.filter((r) => r.name.includes(searchKey.name));
        }
        if (searchKey.code) {
            list = list.filter((r) => r.code && r.code.includes(searchKey.code));
        }
        if (params.name) {
            list = list.filter((r) => r.name.includes(params.name));
        }
        return success(paginate(list, params));
    },

    async getAllRoles() {
        await delay(100);
        return success(roles.map((r) => ({ id: r.id, name: r.name, remark: r.name })));
    },

    async saveRole(data) {
        await delay(200);
        if (!data.id) {
            data.id = roles.length + 1;
        }
        return success(data, data.id ? '更新成功' : '新增成功');
    },

    async deleteRole(id) {
        await delay(200);
        return success(null, '删除成功');
    },

    // ---- 菜单管理 ----
    async getMenuList() {
        await delay(200);
        return success(buildTree(menus));
    },

    async getMenuFlatList() {
        await delay(100);
        return success(menus);
    },

    async saveMenu(data) {
        await delay(200);
        return success(data, data.id ? '更新成功' : '新增成功');
    },

    async deleteMenu(id) {
        await delay(200);
        return success(null, '删除成功');
    },

    // ---- 字典管理 ----
    async getDictList(params = {}) {
        await delay(200);
        let list = [...dicts];
        const searchKey = params.searchKey || {};
        if (searchKey.type) {
            list = list.filter((d) => d.type.includes(searchKey.type));
        }
        if (searchKey.label) {
            list = list.filter((d) => d.label.includes(searchKey.label));
        }
        if (params.type) {
            list = list.filter((d) => d.type === params.type);
        }
        return success(paginate(list, params));
    },

    async saveDict(data) {
        await delay(200);
        if (!data.id) {
            data.id = dicts.length + 1;
        }
        return success(data, data.id ? '更新成功' : '新增成功');
    },

    async deleteDict(id) {
        await delay(200);
        return success(null, '删除成功');
    },

    // ---- 日志 ----
    async getOperationLogs(params = {}) {
        await delay(200);
        let list = [...operationLogs];
        const searchKey = params.searchKey || {};
        if (searchKey.username) {
            list = list.filter((l) => l.username.includes(searchKey.username));
        }
        if (searchKey.operation) {
            list = list.filter((l) => l.operation.includes(searchKey.operation));
        }
        if (params.username) {
            list = list.filter((l) => l.username.includes(params.username));
        }
        return success(paginate(list, params));
    },

    async getLoginLogs(params = {}) {
        await delay(200);
        let list = [...loginLogs];
        const searchKey = params.searchKey || {};
        if (searchKey.username) {
            list = list.filter((l) => l.username.includes(searchKey.username));
        }
        if (searchKey.ip) {
            list = list.filter((l) => l.ip.includes(searchKey.ip));
        }
        if (params.username) {
            list = list.filter((l) => l.username.includes(params.username));
        }
        return success(paginate(list, params));
    },

    // ---- 仪表盘 ----
    async getDashboardStats() {
        await delay(150);
        return success(dashboardStats);
    },
};

// ==================== 工具函数 ====================
function buildTree(flatList, parentId = 0) {
    return flatList
        .filter((item) => item.parentId === parentId)
        .map((item) => ({
            ...item,
            children: buildTree(flatList, item.id),
        }))
        .map((item) => {
            if (item.children.length === 0) delete item.children;
            return item;
        });
}

export default mockApi;
