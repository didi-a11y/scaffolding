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
                                    perms="system:dict:view"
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
            :operation-width="205"
            :page-size="paginated.attrs.limit"
            :perms-batch-delete="'system:dict:delete'"
            @query-for-paginated-list="queryForPaginatedList"
        />

        <!--新增编辑界面-->
        <el-dialog
            :close-on-click-modal="false"
            :title="isCreating ? '新增字典' : '编辑字典'"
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
                <el-form-item label="字典类型" prop="type">
                    <el-input v-model="formData.type" />
                </el-form-item>
                <el-form-item label="字典标签" prop="label">
                    <el-input v-model="formData.label" />
                </el-form-item>
                <el-form-item label="字典值" prop="value">
                    <el-input v-model="formData.value" />
                </el-form-item>
                <el-form-item label="排序">
                    <el-input-number v-model="formData.sort" :min="1" :max="999" />
                </el-form-item>
                <el-form-item label="状态">
                    <el-switch
                        v-model="formData.status"
                        active-text="正常"
                        inactive-text="停用"
                    />
                </el-form-item>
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
    name: 'DictManagement',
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
                key: 'type',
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
                    perms: 'system:dict:edit',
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
                    perms: 'system:dict:delete',
                    type: 'danger',
                    func: (row) => {
                        this.$confirm(`确定删除字典 "${row.label}"？`, '提示', { type: 'warning' })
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
                type: '',
                label: '',
                value: '',
                sort: 1,
                status: true,
            },
        };
    },
    computed: {
        searchFields() {
            return [
                { prop: 'type', label: '字典类型' },
                { prop: 'label', label: '字典标签' },
            ];
        },
        formDataRules() {
            return {
                type: [{ required: true, message: '请输入字典类型', trigger: 'blur' }],
                label: [{ required: true, message: '请输入字典标签', trigger: 'blur' }],
                value: [{ required: true, message: '请输入字典值', trigger: 'blur' }],
            };
        },
        columns() {
            return [
                { prop: 'id', label: 'ID', width: 60, showOverflowTooltip: true },
                { prop: 'type', label: '字典类型', width: 150, showOverflowTooltip: true },
                { prop: 'label', label: '字典标签', width: 150, showOverflowTooltip: true },
                { prop: 'value', label: '字典值', width: 120, showOverflowTooltip: true },
                { prop: 'sort', label: '排序', width: 80, align: 'center', showOverflowTooltip: true },
                {
                    prop: 'status',
                    label: '状态',
                    width: 80,
                    align: 'center',
                    formatter: (val) => val === 1 ? '正常' : '停用',
                    showOverflowTooltip: true,
                },
                { prop: 'createTime', label: '创建时间', minWidth: 150, showOverflowTooltip: true },
            ];
        },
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
            const result = await mockApi.getDictList(this.paginated.attrs);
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
                await mockApi.deleteDict(id);
                const idx = this.paginated.list.findIndex((v) => v.id === id);
                if (idx !== -1) this.paginated.list.splice(idx, 1);
            }
            this.$message.success('删除成功');
        },
        handleAdd() {
            this.editDialogVisible = true;
            this.isCreating = true;
            this.formData = { id: 0, type: '', label: '', value: '', sort: 1, status: true };
        },
        submitForm() {
            this.$refs.formData.validate((valid) => {
                if (valid) {
                    this.$confirm('确定提交？', '提示', {}).then(async () => {
                        this.editLoading = true;
                        const result = await mockApi.saveDict(Object.assign({}, this.formData));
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
