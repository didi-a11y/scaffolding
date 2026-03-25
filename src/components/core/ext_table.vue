<template>
    <el-container>
        <!--表格栏-->
        <el-main>
            <el-table
                v-loading="loading"
                :align="align"
                :border="border"
                :data="data"
                :highlight-current-row="highlightCurrentRow"
                :max-height="maxHeight"
                :stripe="stripe"
                style="width: 100%"
                @current-change="handleCurrentRowChange"
                @selection-change="selectionChange"
            >
                <el-table-column
                    v-if="batchDelete && showOperation"
                    align="center"
                    :selectable="selectable"
                    type="selection"
                    width="48"
                />
                <el-table-column
                    v-for="(column, idx) in columns"
                    :key="idx"
                    :align="column.align"
                    :fixed="column.fixed"
                    :label="column.label"
                    :min-width="column.minWidth"
                    :prop="column.prop"
                    :show-overflow-tooltip="column.showOverflowTooltip"
                    :sortable="column.sortable === null ? true : column.sortable"
                    :type="column.type"
                    :width="column.width"
                >
                    <template #default="scope">
                        <el-avatar
                            v-if="column.propType === 'image'"
                            :size="column.imageSize || 35"
                            :src="getColumnValue(scope.row, column.prop)"
                            fit="cover"
                        >
                            <template #error>
                                <i class="el-icon-picture-outline"></i>
                            </template>
                        </el-avatar>
                        <el-switch
                            v-else-if="column.propType === 'bool'"
                            v-model="scope.row[column.prop]"
                            @change="
                                !isInitializing &&
                                    column.clickFlag &&
                                    column.func(scope.row.id, scope.row[column.prop])
                            "
                        />
                        <el-link
                            v-else-if="column.propType === 'link'"
                            type="primary"
                            :underline="false"
                            @click="column.func && column.func(scope.row)"
                        >
                            {{
                                column.text
                                    || getColumnValue(scope.row, column.prop)
                                    || column.label
                            }}
                        </el-link>
                        <span v-else-if="column.formatter">
                            {{
                                column.formatter(
                                    getColumnValue(scope.row, column.prop),
                                    '',
                                    column.prop,
                                    scope.row
                                )
                            }}
                        </span>
                        <span v-else>{{ getColumnValue(scope.row, column.prop) }}</span>
                    </template>
                </el-table-column>
                <el-table-column
                    v-if="showOperation"
                    label="操作"
                    :width="operationWidth"
                    align="center"
                    fixed="right"
                    header-align="center"
                >
                    <template #default="scope">
                        <div style="display: flex; gap: 8px; justify-content: center">
                            <template v-for="(op, idx) in operations" :key="idx">
                                <ext-button
                                    v-if="!op.show || op.show(scope.row)"
                                    :disabled="!selectable(scope.row)"
                                    :icon="op.icon"
                                    :label="op.label"
                                    :perms="op.perms"
                                    :type="op.type"
                                    @click="op.func(scope.row)"
                                />
                            </template>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
        </el-main>
        <!--分页栏-->
        <el-footer>
            <ext-button
                v-if="batchDelete && showOperation"
                :disabled="selections.length === 0"
                label="批量删除"
                :perms="permsBatchDelete"
                type="danger"
                @click="handleBatchDelete()"
            />
            <el-pagination
                v-if="isPaging"
                :current-page="attrs.currPage"
                :page-size="pageSize"
                :total="count"
                :pager-count="5"
                layout="total, prev, pager, next, jumper"
                @current-change="handleCurrentChange"
            />
        </el-footer>
    </el-container>
</template>

<script>
import extButton from '@/components/core/ext_button.vue';
export default {
    name: 'ExtTable',
    components: {
        extButton,
    },
    props: {
        columns: {
            type: Array,
            default: () => [],
        },
        operations: {
            type: Array,
            default: () => [],
        },
        data: {
            type: Array,
            default: () => [],
        },
        align: {
            type: String,
            default: 'left',
        },
        maxHeight: {
            type: Number,
            default: 560,
        },
        showOperation: {
            type: Boolean,
            default: true,
        },
        operationWidth: {
            type: Number,
            default: 205,
        },
        border: {
            type: Boolean,
            default: false,
        },
        stripe: {
            type: Boolean,
            default: true,
        },
        highlightCurrentRow: {
            type: Boolean,
            default: true,
        },
        batchDelete: {
            type: Function,
            default: () => null,
            required: false,
        },
        permsBatchDelete: {
            type: String,
            default: '',
        },
        disableIds: {
            type: Array,
            default: () => [],
        },
        isPaging: {
            type: Boolean,
            default: true,
        },
        pageSize: {
            type: Number,
            default: 9,
        },
        count: {
            type: Number,
            default: 0,
        },
        currPage: {
            type: Number,
            default: 1,
        },
    },
    emits: ['queryForPaginatedList', 'selectionChange', 'handleCurrentRowChange'],
    data() {
        return {
            attrs: {
                searchKey: {},
                currPage: this.currPage || 1,
                offset: 0,
                limit: this.pageSize,
            },
            loading: false,
            selections: [],
            isInitializing: true,
            initTimer: null,
        };
    },
    computed: {
        getColumnValue() {
            return function (row, prop) {
                const _props = prop.split('.');
                let _value = row[_props[0]];
                if (_value) {
                    for (let i = 1; i < _props.length; i++) {
                        _value = _value[_props[i]];
                        if (!_value) break;
                    }
                }
                return _value;
            };
        },
    },
    watch: {
        data: {
            handler() {
                if (this.isInitializing) {
                    if (this.initTimer) {
                        clearTimeout(this.initTimer);
                        this.initTimer = null;
                    }
                    this.$nextTick(() => {
                        this.initTimer = setTimeout(() => {
                            this.isInitializing = false;
                            this.initTimer = null;
                        }, 300);
                    });
                }
                if (!this.isPaging) {
                    this.loading = false;
                }
            },
            immediate: true,
        },
        currPage: {
            handler(newPage) {
                if (newPage && newPage !== this.attrs.currPage) {
                    this.attrs.currPage = newPage;
                    this.attrs.offset = (newPage - 1) * this.pageSize;
                }
            },
            immediate: true,
        },
    },
    mounted() {
        if (this.isPaging) {
            this.attrs.currPage = this.currPage || 1;
            this.attrs.offset = (this.attrs.currPage - 1) * this.pageSize;
            this.queryForPaginatedList();
        } else {
            this.loading = false;
        }
    },
    beforeUnmount() {
        if (this.initTimer) {
            clearTimeout(this.initTimer);
            this.initTimer = null;
        }
    },
    methods: {
        queryForPaginatedList() {
            this.loading = true;
            this.isInitializing = true;
            if (this.initTimer) {
                clearTimeout(this.initTimer);
                this.initTimer = null;
            }
            const cb = () => {
                this.loading = false;
                this.$nextTick(() => {
                    this.initTimer = setTimeout(() => {
                        this.isInitializing = false;
                        this.initTimer = null;
                    }, 300);
                });
            };
            this.$emit('queryForPaginatedList', { attrs: this.attrs, cb });
        },
        selectionChange(selections) {
            this.selections = selections;
            this.$emit('selectionChange', { selections });
        },
        handleCurrentRowChange(row) {
            this.$emit('handleCurrentRowChange', row);
        },
        handleCurrentChange(currPage) {
            if (!this.isPaging) return;
            if (this.attrs.currPage !== currPage) {
                this.attrs.currPage = currPage;
                this.attrs.offset = (currPage - 1) * this.pageSize;
                this.queryForPaginatedList();
            }
        },
        handleBatchDelete() {
            this.$confirm('确定删除选中的记录？', '提示', {
                type: 'warning',
            }).then(() => {
                const _ids = this.selections.map((item) => item.id);
                if (this.batchDelete) {
                    this.batchDelete(_ids);
                }
            });
        },
        selectable(row) {
            if (this.disableIds && this.disableIds.includes(row.id)) {
                return false;
            }
            return true;
        },
    },
};
</script>

<style scoped lang="scss">
.el-main {
    padding: 0px;
}
.el-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0px;
    height: 44px;
    min-height: 44px;
}
</style>
