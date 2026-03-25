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
                            placeholder="请输入搜索内容"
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
                                    perms="permission:sys_user:view"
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
            :operations="operations"
            :operation-width="240"
            :page-size="paginated.attrs.limit"
            :perms-batch-delete="'permission:sys_user:delete'"
            @query-for-paginated-list="queryForPaginatedList"
        />

        <!--新增编辑界面-->
        <el-dialog
            :close-on-click-modal="false"
            :title="isCreating ? '新增用户' : '编辑用户'"
            :model-value="editDialogVisible"
            width="40%"
        >
            <el-form
                ref="formData"
                :model="formData"
                :rules="formDataRules"
                label-position="right"
                label-width="80px"
            >
                <el-row>
                    <el-col :span="14">
                        <el-form-item label="用户名" prop="username">
                            <el-input v-model="formData.username" />
                        </el-form-item>
                        <el-form-item label="密码" prop="password">
                            <el-input v-model="formData.password" type="password" />
                        </el-form-item>
                        <el-form-item label="邮箱" prop="email">
                            <el-input v-model="formData.email" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="10">
                        <el-form-item label="姓名" prop="realName">
                            <el-input v-model="formData.realName" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="14">
                        <el-form-item label="手机号" prop="phone">
                            <el-input v-model="formData.phone" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="10">
                        <el-form-item label="状态" prop="status">
                            <el-switch
                                v-model="formData.status"
                                active-text="正常"
                                inactive-text="停用"
                            />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="角色" prop="roleIds">
                            <el-select
                                v-model="formData.roleIds"
                                multiple
                                placeholder="请选择角色"
                                style="width: 100%"
                            >
                                <el-option
                                    v-for="item in allRoles"
                                    :key="item.id"
                                    :label="item.name"
                                    :value="item.id"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button round @click="editDialogVisible = false">取消</el-button>
                    <el-button :loading="editLoading" round type="primary" @click="submitForm">确定</el-button>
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
    name: 'UserManagement',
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
                key: 'username',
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
                    perms: 'permission:sys_user:edit',
                    type: 'primary',
                    func: (row) => {
                        this.editDialogVisible = true;
                        this.isCreating = false;
                        this.formData = Object.assign({}, this.formData, row);
                    },
                },
                {
                    label: '删除',
                    icon: 'el-icon-delete',
                    perms: 'permission:sys_user:delete',
                    type: 'danger',
                    func: (row) => {
                        this.$confirm('确定删除该用户？', '提示', { type: 'warning' })
                            .then(async () => {
                                await this.batchDelete([row.id]);
                            });
                    },
                },
            ],
            isCreating: false,
            editDialogVisible: false,
            editLoading: false,
            formData: {
                id: 0,
                username: '',
                password: '',
                realName: '',
                email: '',
                phone: '',
                status: true,
                roleIds: [],
            },
            allRoles: [],
        };
    },
    computed: {
        searchFields() {
            return [
                { prop: 'username', label: '用户名' },
                { prop: 'email', label: '邮箱' },
                { prop: 'phone', label: '手机号' },
            ];
        },
        formDataRules() {
            return {
                username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
            };
        },
        columns() {
            return [
                { prop: 'id', label: 'ID', width: 60, showOverflowTooltip: true },
                { prop: 'username', label: '用户名', showOverflowTooltip: true },
                { prop: 'realName', label: '姓名', width: 120, showOverflowTooltip: true },
                { prop: 'roleNames', label: '角色', width: 150, showOverflowTooltip: true },
                { prop: 'email', label: '邮箱', width: 180, showOverflowTooltip: true },
                { prop: 'phone', label: '手机号', width: 140, showOverflowTooltip: true },
                {
                    prop: 'status',
                    label: '状态',
                    width: 80,
                    align: 'center',
                    formatter: (val) => val === 1 ? '正常' : '停用',
                    showOverflowTooltip: true,
                },
                { prop: 'createTime', label: '创建时间', width: 170, showOverflowTooltip: true },
            ];
        },
    },
    mounted() {
        this.getAllRoles();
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
            const result = await mockApi.getUserList(this.paginated.attrs);
            if (result.succeed === 1 && result.code === 200) {
                this.paginated.list = result.data.list;
                this.paginated.attrs.count = result.data.count;
            }
            if (data && data.cb) {
                data.cb();
            }
        },
        async getAllRoles() {
            const result = await mockApi.getAllRoles();
            if (result.succeed === 1) {
                this.allRoles = result.data;
            }
        },
        async batchDelete(ids) {
            for (const id of ids) {
                await mockApi.deleteUser(id);
                const idx = this.paginated.list.findIndex((v) => v.id === id);
                if (idx !== -1) this.paginated.list.splice(idx, 1);
            }
            this.$message.success('删除成功');
        },
        handleAdd() {
            this.editDialogVisible = true;
            this.isCreating = true;
            this.formData = {
                id: 0,
                username: '',
                password: '',
                realName: '',
                email: '',
                phone: '',
                status: true,
                roleIds: [],
            };
        },
        submitForm() {
            this.$refs.formData.validate((valid) => {
                if (valid) {
                    this.$confirm('确定提交？', '提示', {}).then(async () => {
                        this.editLoading = true;
                        const result = await mockApi.saveUser(Object.assign({}, this.formData));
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
    },
};
</script>

<style scoped lang="scss"></style>
