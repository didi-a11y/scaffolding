<template>
    <el-sub-menu
        v-if="menu.children && menu.children.length >= 1"
        :index="'' + menu.id"
        class="submenu"
    >
        <template #title>
            <el-icon><component :is="menu.icon || 'Menu'" /></el-icon>
            <span style="margin-left: 6px">{{ menu.name }}</span>
        </template>
        <menu-tree v-for="item in menu.children" :key="item.id" :menu="item" />
    </el-sub-menu>
    <el-menu-item v-else :index="'' + menu.id" class="menuitem" @click="handleRoute(menu)">
        <template #title>
            <el-icon><component :is="menu.icon || 'Menu'" /></el-icon>
            <span>{{ menu.name }}</span>
        </template>
    </el-menu-item>
</template>

<script>
export default {
    name: 'MenuTree',
    props: {
        menu: {
            type: Object,
            required: true,
        },
    },
    methods: {
        handleRoute(menu) {
            if (menu.path) {
                this.$router.push(menu.path).catch(() => {});
            }
        },
    },
};
</script>

<style scoped lang="scss">
.submenu :deep(.el-sub-menu__title) {
    height: 42px;
    line-height: 42px;
}
.menuitem {
    font-size: 13px;
    height: 32px;
    line-height: 32px;
    gap: 4px;
}
</style>
