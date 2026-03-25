import store from '@/store';

/**
 * 检查当前用户是否拥有指定权限
 * 超级管理员(id=1)拥有所有权限
 */
export function hasPermit(permission) {
    const user = store.state.loginUser;
    if (!user) return false;
    if (user.id === 1) return true; // 超级管理员
    if (!user.perms || !Array.isArray(user.perms)) return false;
    return user.perms.includes(permission);
}
