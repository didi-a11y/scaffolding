<template>
    <el-button
        :disabled="!hasPerms(perms)"
        :loading="loading"
        :size="size"
        :type="type"
        :circle="circle"
        :round="!circle"
        class="ext-button"
        @click="handleClick"
    >
        <i v-if="icon" :class="icon"></i>
        <span v-if="!circle && label">{{ label }}</span>
        <span v-else-if="circle && !icon">&nbsp;</span>
    </el-button>
</template>

<script>
import { hasPermit } from '@/utils/permit.js';
export default {
    name: 'ExtButton',
    props: {
        label: {
            type: String,
            default: '',
        },
        icon: {
            type: String,
            default: '',
        },
        size: {
            type: String,
            default: 'default',
        },
        type: {
            type: String,
            default: null,
        },
        loading: {
            type: Boolean,
            default: false,
        },
        round: {
            type: Boolean,
            default: true,
        },
        circle: {
            type: Boolean,
            default: false,
        },
        disabled: {
            type: Boolean,
            default: false,
        },
        perms: {
            type: String,
            default: null,
        },
    },
    emits: ['click'],
    methods: {
        handleClick(event) {
            this.$emit('click', event);
        },
        hasPerms(perms) {
            if (perms) {
                return hasPermit(perms) && !this.disabled;
            }
            return true;
        },
    },
};
</script>

<style scoped lang="scss">
.el-button > span {
    gap: 4px;
}
</style>
