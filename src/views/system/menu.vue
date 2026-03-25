<template>
    <div class="page-container">
        <!-- 导航与工具栏 -->
        <el-row class="top-row">
            <el-col class="content-fit">
                <bread-crumb />
            </el-col>
            <el-col class="top-bar flex-grow">
                <el-form :inline="true">
                    <el-form-item>
                        <el-button-group>
                            <el-tooltip content="新增" placement="top">
                                <el-button round @click="handleAdd">
                                    <el-icon><Plus /></el-icon>
                                </el-button>
                            </el-tooltip>
                            <el-tooltip content="刷新" placement="top">
                                <el-button round @click="findTreeData">
                                    <el-icon><Refresh /></el-icon>
                                </el-button>
                            </el-tooltip>
                        </el-button-group>
                    </el-form-item>
                </el-form>
            </el-col>
        </el-row>

        <!-- 表格树内容栏 -->
        <el-table
            v-loading="loading"
            :data="menuTreeData"
            :row-key="(row) => row.id"
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            :row-class-name="getRowClassName"
            stripe
            style="width: 100%"
        >
            <el-table-column label="名称" prop="name">
                <template #default="scope">
                    <span :style="getNameStyle(scope.row)">{{ scope.row.name }}</span>
                </template>
            </el-table-column>
            <el-table-column align="center" label="图标" width="80">
                <template #default="scope">
                    <el-icon v-if="scope.row.icon"><component :is="scope.row.icon" /></el-icon>
                </template>
            </el-table-column>
            <el-table-column align="center" label="类型" width="100" prop="type">
                <template #default="scope">
                    <el-tag v-if="scope.row.type === 0">目录</el-tag>
                    <el-tag v-else-if="scope.row.type === 1" type="success">菜单</el-tag>
                    <el-tag v-else-if="scope.row.type === 2" type="info">按钮</el-tag>
                </template>
            </el-table-column>
            <el-table-column align="center" label="上级菜单" width="120" prop="parentName" />
            <el-table-column :show-overflow-tooltip="true" label="菜单URL" width="180" prop="url" />
            <el-table-column :show-overflow-tooltip="true" label="授权标识" width="200" prop="perms" />
            <el-table-column align="center" label="排序" width="80" prop="orderNum" />
            <el-table-column label="操作" fixed="right" width="210" align="center">
                <template #default="scope">
                    <div style="display: flex; gap: 8px; justify-content: center">
                        <ext-button
                            label="编辑"
                            icon="el-icon-edit"
                            perms="sys:menu:edit"
                            @click="handleEdit(scope.row)"
                        />
                        <ext-button
                            label="删除"
                            icon="el-icon-delete"
                            perms="sys:menu:delete"
                            type="danger"
                            @click="handleDelete(scope.row)"
                        />
                    </div>
                </template>
            </el-table-column>
        </el-table>

        <!-- 新增/编辑弹窗 -->
        <el-dialog
            :close-on-click-modal="false"
            :title="!formData.id ? '新增菜单' : '编辑菜单'"
            :model-value="dialogVisible"
            width="40%"
        >
            <el-form
                ref="formData"
                :model="formData"
                :rules="dataRule"
                label-width="80px"
                @keyup.enter="submitForm()"
            >
                <el-form-item label="菜单类型" prop="type">
                    <el-radio-group v-model="formData.type">
                        <el-radio :value="0">目录</el-radio>
                        <el-radio :value="1">菜单</el-radio>
                        <el-radio :value="2">按钮</el-radio>
                    </el-radio-group>
                </el-form-item>
                <el-form-item :label="menuTypeLabels[formData.type] + '名称'" prop="name">
                    <el-input
                        v-model="formData.name"
                        :placeholder="menuTypeLabels[formData.type] + '名称'"
                    />
                </el-form-item>
                <el-form-item label="上级菜单" prop="parentName">
                    <el-select v-model="formData.parentId" placeholder="请选择上级菜单" style="width: 100%">
                        <el-option label="顶级菜单" :value="0" />
                        <el-option
                            v-for="item in parentMenuOptions"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item v-if="formData.type !== 0" label="授权标识" prop="perms">
                    <el-input v-model="formData.perms" placeholder="如：system:user:add" />
                </el-form-item>
                <el-form-item v-if="formData.type === 1" label="菜单路由" prop="url">
                    <el-row>
                        <el-col :span="14">
                            <el-input v-model="formData.url" placeholder="如：/system/user" />
                        </el-col>
                        <el-col :span="10">
                            <el-switch
                                v-model="formData.isShow"
                                active-text="显示"
                                inactive-text="隐藏"
                                style="margin-left: 10px"
                            />
                        </el-col>
                    </el-row>
                </el-form-item>
                <el-form-item v-if="formData.type !== 2" label="排序" prop="orderNum">
                    <el-input-number
                        v-model="formData.orderNum"
                        :min="0"
                        controls-position="right"
                        style="width: 80px"
                    />
                </el-form-item>
                <el-form-item v-if="formData.type !== 2" label="菜单图标" prop="icon">
                    <el-input v-model="formData.icon" placeholder="Element Plus 图标名" />
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button round @click="dialogVisible = false">取消</el-button>
                    <el-button round type="primary" @click="submitForm()">提交</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script>
import { Plus, Refresh } from '@element-plus/icons-vue';
import breadCrumb from '@/components/common/bread-crumb.vue';
import extButton from '@/components/core/ext_button.vue';
import mockApi from '@/mock/index.js';

export default {
    name: 'MenuManagement',
    components: {
        breadCrumb,
        extButton,
        Plus,
        Refresh,
    },
    data() {
        return {
            loading: false,
            menuTreeData: [],
            dialogVisible: false,
            menuTypeLabels: ['目录', '菜单', '按钮'],
            formData: {
                id: 0,
                type: 1,
                name: '',
                parentId: 0,
                parentName: '',
                url: '',
                perms: '',
                orderNum: 0,
                icon: '',
                isShow: true,
            },
            dataRule: {
                name: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
            },
        };
    },
    computed: {
        parentMenuOptions() {
            const options = [];
            this.flattenMenus(this.menuTreeData, options);
            // Only directories and menus can be parents
            return options.filter((m) => m.type !== 2);
        },
    },
    mounted() {
        this.findTreeData();
    },
    methods: {
        async findTreeData() {
            this.loading = true;
            const result = await mockApi.getMenuList();
            if (result.succeed === 1) {
                this.menuTreeData = result.data;
            }
            this.loading = false;
        },
        flattenMenus(tree, result) {
            tree.forEach((item) => {
                result.push({ id: item.id, name: item.name, type: item.type });
                if (item.children) {
                    this.flattenMenus(item.children, result);
                }
            });
        },
        handleAdd() {
            this.dialogVisible = true;
            this.formData = {
                id: 0,
                type: 1,
                name: '',
                parentId: 0,
                parentName: '',
                url: '',
                perms: '',
                orderNum: 0,
                icon: '',
                isShow: true,
            };
        },
        handleEdit(row) {
            this.dialogVisible = true;
            this.formData = Object.assign({}, row);
            delete this.formData.children;
        },
        handleDelete(row) {
            this.$confirm('确定删除该菜单及其子菜单？', '提示', { type: 'warning' })
                .then(async () => {
                    const result = await mockApi.deleteMenu(row.id);
                    if (result.succeed === 1) {
                        this.$message.success('删除成功');
                        this.findTreeData();
                    }
                })
                .catch(() => {});
        },
        submitForm() {
            this.$refs.formData.validate((valid) => {
                if (valid) {
                    this.$confirm('确定提交？', '提示', {}).then(async () => {
                        const result = await mockApi.saveMenu(Object.assign({}, this.formData));
                        if (result.succeed === 1) {
                            this.$message.success(result.description);
                            this.dialogVisible = false;
                            this.findTreeData();
                        }
                    });
                }
            });
        },
        getRowClassName({ row }) {
            return this.isLeafNode(row) ? 'leaf-node-row' : 'parent-node-row';
        },
        getNameStyle(row) {
            const baseStyle = {
                paddingLeft: '20px',
                lineHeight: '30px',
            };
            if (this.isLeafNode(row)) {
                return {
                    ...baseStyle,
                    color: '#666',
                    fontSize: '13px',
                };
            }
            return baseStyle;
        },
        isLeafNode(row) {
            return !row.children || row.children.length === 0;
        },
    },
};
</script>

<style scoped lang="scss">
// 叶子节点样式
:deep(.el-table__row) {
    &.leaf-node-row {
        height: 40px;
    }
    &.parent-node-row {
        height: 50px;
        font-weight: 500;
    }
}

:deep(.el-table__expand-icon) {
    margin-right: 8px;
}
</style>
