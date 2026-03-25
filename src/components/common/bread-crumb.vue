<template>
    <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item v-for="(item, index) in navItems" :key="`${item.path}-${item.name}-${index}`">
            <router-link v-if="item.path" :to="item.path">
                {{ item.name }}
            </router-link>
            <span v-else>{{ item.name }}</span>
        </el-breadcrumb-item>
    </el-breadcrumb>
</template>

<script>
export default {
    name: 'Breadcrumb',
    computed: {
        navItems() {
            const nav = this.$route.meta?.nav;
            if (Array.isArray(nav) && nav.length > 0) {
                return nav;
            }
            const name = this.$route.name;
            if (name) {
                return [{ path: '', name }];
            }
            return [];
        },
    },
};
</script>

<style scoped lang="scss">
.breadcrumb {
    padding: 4px 0;
}
</style>
