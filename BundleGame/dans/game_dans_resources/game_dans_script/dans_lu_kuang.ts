const { ccclass, property } = cc._decorator;

@ccclass
export default class DanLuKuang extends cc.Component {
    @property
    spacingX: number = 9; // 水平间距

    @property
    spacingY: number = 2; // 垂直间距

    @property
    columnCount: number = 6; // 列数

    @property
    rowCount: number = 4; // 行数

    onLoad() {
        this.node.on('child-added', this.updateLayout, this);
        this.node.on('child-removed', this.updateLayout, this);
        this.updateLayout();
    }

    onDestroy() {
        this.node.off('child-added', this.updateLayout, this);
        this.node.off('child-removed', this.updateLayout, this);
    }

    updateLayout() {
        const children = this.node.children;
        const columnCount = this.columnCount;
        const rowCount = this.rowCount;

        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            const col = Math.floor(i / rowCount); // 当前列
            const row = i % rowCount // 当前行

            let x = col * (child.width + this.spacingX);
            let y;

            // 判断当前列的排列方向
            if (col % 2 === 0) {
                // 从上往下排列
                y = -row * (child.height + this.spacingY);
            } else {
                // 从下往上排列
                y = -(rowCount - 1 - row) * (child.height + this.spacingY);
            }

            child.setPosition(cc.v2(x, y));
        }
    }
}
