<template>
    <div class="page-container">
        <!-- 导航与工具栏 -->
        <el-row class="top-row">
            <el-col class="content-fit">
                <bread-crumb />
            </el-col>
            <el-col class="top-bar flex-grow">
                <el-form :inline="true" :model="filters" class="search-form">
                    <el-form-item>
                        <el-input
                            v-model="filters.value"
                            placeholder="请输入内容"
                        >
                            <template #prepend>
                                <el-select
                                    v-model="filters.key"
                                    class="search-prepend"
                                    placeholder="请选择"
                                >
                                    <el-option
                                        v-for="item in searchFields"
                                        :key="item.prop"
                                        :label="item.label"
                                        :value="item.prop"
                                    />
                                </el-select>
                            </template>
                            <template #append>
                                <ext-button
                                    label="搜索"
                                    perms="permission:role:view"
                                    type="primary"
                                    @click="handleRefresh"
                                />
                            </template>
                        </el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button-group>
                            <el-tooltip content="新增" placement="top">
                                <el-button round @click="handleAdd">
                                    <el-icon><Plus /></el-icon>
                                </el-button>
                            </el-tooltip>
                            <el-tooltip content="刷新" placement="top">
                                <el-button round @click="handleRefresh">
                                    <el-icon><Refresh /></el-icon>
                                </el-button>
                            </el-tooltip>
                        </el-button-group>
                    </el-form-item>
                </el-form>
            </el-col>
        </el-row>

        <!--表格内容栏-->
        <ext-table
            :batch-delete="batchDelete"
            :columns="columns"
            :count="paginated.attrs.count"
            :curr-page="paginated.attrs.currPage"
            :data="paginated.list"
            :disable-ids="disableIds"
            :highlight-current-row="true"
            :operations="operations"
            :operation-width="operationWidth"
            :page-size="paginated.attrs.limit"
            :perms-batch-delete="'permission:role:delete'"
            :stripe="false"
            @handle-current-row-change="handleRoleSelectChange"
            @query-for-paginated-list="queryForPaginatedList"
        />

        <!--角色菜单，表格树内容栏-->
        <el-container class="role-menu-container">
            <el-header class="role-menu-header">
                <span>角色授权</span>
                <div class="role-menu-header-right">
                    <el-checkbox
                        v-model="checkAll"
                        :disabled="selectRole.id === null || disableIds.includes(selectRole.id)"
                        @change="handleCheckAll"
                    >
                        <b>全选</b>
                    </el-checkbox>
                    <ext-button
                        :disabled="selectRole.id === null || disableIds.includes(selectRole.id)"
                        label="重置"
                        perms="permission:role:edit"
                        type="primary"
                        @click="resetSelection"
                    />
                    <ext-button
                        :disabled="selectRole.id === null || disableIds.includes(selectRole.id)"
                        label="提交"
                        :loading="authLoading"
                        perms="permission:role:edit"
                        type="primary"
                        @click="submitAuthForm"
                    />
                </div>
            </el-header>
            <el-main style="padding: 0px">
                <el-tree
                    ref="menuTree"
                    v-loading="menuLoading"
                    :data="menuData"
                    :props="defaultProps"
                    :show-checkbox="!disableIds.includes(selectRole.id)"
                    node-key="id"
                >
                    <template #default="{ node, data }">
                        <span class="custom-tree-node">
                            <el-icon v-if="data && data.icon" style="margin: 0 8px">
                                <component :is="data.icon" />
                            </el-icon>
                            {{ node && node.label ? node.label : '' }}
                        </span>
                    </template>
                </el-tree>
            </el-main>
        </el-container>

        <!--新增编辑界面-->
        <el-dialog
            :close-on-click-modal="false"
            :title="isCreating ? '新增角色' : '编辑角色'"
            :model-value="editDialogVisible"
            width="40%"
        >
            <el-form ref="formData" :model="formData" :rules="formDataRules" label-width="80px">
                <el-form-item label="角色名" prop="name">
                    <el-input v-model="formData.name" />
                </el-form-item>
                <el-form-item label="备注" prop="remark">
                    <el-input v-model="formData.remark" type="textarea" />
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button round @click="editDialogVisible = false">取消</el-button>
                    <el-button :loading="editLoading" round type="primary" @click="submitForm">提交</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script>
import { Plus, Refresh } from '@element-plus/icons-vue';
import extTable from '@/components/core/ext_table.vue';
import breadCrumb from '@/components/common/bread-crumb.vue';
import extButton from '@/components/core/ext_button.vue';
import mockApi from '@/mock/index.js';

export default {
    name: 'RoleManagement',
    components: {
        extTable,
        breadCrumb,
        extButton,
        Plus,
        Refresh,
    },
    data() {
        return {
            filters: {
                key: 'name',
                value: '',
            },
            paginated: {
                attrs: {
                    searchKey: {},
                    currPage: 1,
                    offset: 0,
                    limit: 9,
                    count: 0,
                },
                list: [],
            },
            operations: [
                {
                    label: '编辑',
                    icon: 'el-icon-edit',
                    perms: 'permission:role:edit',
                    func: (row) => {
                        this.editDialogVisible = true;
                        this.isCreating = false;
                        this.formData = Object.assign({}, row);
                    },
                },
                {
                    label: '删除',
                    icon: 'el-icon-delete',
                    perms: 'permission:role:delete',
                    type: 'danger',
                    func: (row) => {
                        this.$confirm('确定删除该角色？', '提示', { type: 'warning' })
                            .then(async () => {
                                await this.batchDelete([row.id]);
                            });
                    },
                },
            ],
            disableIds: [1],
            isCreating: false,
            editDialogVisible: false,
            editLoading: false,
            formData: {
                id: 0,
                name: '',
                remark: '',
            },
            formDataRules: {
                name: [{ required: true, message: '请输入角色名', trigger: 'blur' }],
            },
            selectRole: { id: null },
            menuData: [],
            menuLoading: false,
            authLoading: false,
            checkAll: false,
            currentRoleMenus: [],
            defaultProps: {
                children: 'children',
                label: 'name',
            },
        };
    },
    computed: {
        operationWidth() {
            return this.operations.length * 120;
        },
        searchFields() {
            return [
                { prop: 'name', label: '角色名' },
                { prop: 'remark', label: '备注' },
            ];
        },
        columns() {
            return [
                { prop: 'id', label: 'ID', width: 60, showOverflowTooltip: true },
                { prop: 'name', label: '角色名', width: 120, showOverflowTooltip: true },
                { prop: 'remark', label: '备注', showOverflowTooltip: true },
                { prop: 'createTime', label: '创建时间', width: 160, showOverflowTooltip: true },
            ];
        },
    },
    mounted() {
        this.getMenuTree();
    },
    methods: {
        handleRefresh() {
            this.paginated.attrs.currPage = 1;
            this.paginated.attrs.offset = 0;
            this.queryForPaginatedList({ attrs: this.paginated.attrs, cb: () => {} });
        },
        async queryForPaginatedList(data) {
            if (data && data.attrs) {
                this.paginated.attrs.currPage = data.attrs.currPage || this.paginated.attrs.currPage;
                this.paginated.attrs.offset = data.attrs.offset !== undefined ? data.attrs.offset : this.paginated.attrs.offset;
                this.paginated.attrs.limit = data.attrs.limit || this.paginated.attrs.limit;
            }
            this.paginated.attrs.searchKey = {};
            if (this.filters.key && this.filters.value) {
                this.paginated.attrs.searchKey[this.filters.key] = this.filters.value;
            }
            const result = await mockApi.getRoleList(this.paginated.attrs);
            if (result.succeed === 1 && result.code === 200) {
                this.paginated.list = result.data.list;
                this.paginated.attrs.count = result.data.count;
            }
            if (data && data.cb) {
                data.cb();
            }
        },
        async batchDelete(ids) {
            for (const id of ids) {
                await mockApi.deleteRole(id);
                const idx = this.paginated.list.findIndex((v) => v.id === id);
                if (idx !== -1) this.paginated.list.splice(idx, 1);
            }
            this.$message.success('删除成功');
        },
        handleAdd() {
            this.editDialogVisible = true;
            this.isCreating = true;
            this.formData = { id: 0, name: '', remark: '' };
        },
        submitForm() {
            this.$refs.formData.validate((valid) => {
                if (valid) {
                    this.$confirm('确定提交？', '提示', {}).then(async () => {
                        this.editLoading = true;
                        const result = await mockApi.saveRole(Object.assign({}, this.formData));
                        this.editLoading = false;
                        if (result.succeed === 1) {
                            this.$message.success(result.description);
                            this.editDialogVisible = false;
                            this.handleRefresh();
                        }
                    });
                }
            });
        },
        async getMenuTree() {
            this.menuLoading = true;
            const result = await mockApi.getMenuList();
            if (result.succeed === 1) {
                this.menuData = result.data;
            }
            this.menuLoading = false;
        },
        handleRoleSelectChange(row) {
            if (row) {
                this.selectRole = row;
                // Mock: set checked based on role's menuIds
                const menuIds = row.menuIds || [];
                this.$nextTick(() => {
                    if (this.$refs.menuTree) {
                        this.$refs.menuTree.setCheckedKeys(menuIds);
                        this.currentRoleMenus = menuIds;
                    }
                });
            }
        },
        resetSelection() {
            this.checkAll = false;
            if (this.$refs.menuTree) {
                this.$refs.menuTree.setCheckedKeys(this.currentRoleMenus);
            }
        },
        handleCheckAll() {
            if (this.checkAll) {
                const allIds = [];
                this.collectAllIds(this.menuData, allIds);
                this.$refs.menuTree.setCheckedKeys(allIds);
            } else {
                this.$refs.menuTree.setCheckedKeys([]);
            }
        },
        collectAllIds(menuData, ids) {
            menuData.forEach((menu) => {
                ids.push(menu.id);
                if (menu.children) {
                    this.collectAllIds(menu.children, ids);
                }
            });
        },
        submitAuthForm() {
            this.authLoading = true;
            const checkedNodes = this.$refs.menuTree.getCheckedNodes(false, true);
            const menuIds = checkedNodes.map((n) => n.id);
            // Mock save
            setTimeout(() => {
                this.$message.success(`已为角色 "${this.selectRole.name}" 分配 ${menuIds.length} 个权限`);
                this.authLoading = false;
            }, 300);
        },
    },
};
</script>

<style lang="scss" scoped>
.page-container :deep(.role-menu-container) {
    margin-left: 10px;
    width: 60%;
    .role-menu-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .role-menu-header-right {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 10px;
        }
    }
}

.role-menu-container :deep(.el-header) {
    text-align: right;
    border-bottom: 2px solid #dcdfe6;
}

.custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    font-size: 13px;
    padding-right: 8px;
}
</style>
