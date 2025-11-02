class AVLNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.height = 1;
        this.x = 0;
        this.y = 0;
        this.id = `node-${Math.random().toString(36).substr(2, 9)}`;
    }
}

class AVLTree {
    constructor() {
        this.root = null;
        this.steps = [];
    }

    height(node) { return node ? node.height : 0; }

    getBalance(node) { return node ? this.height(node.left) - this.height(node.right) : 0; }

    updateHeight(node) { node.height = 1 + Math.max(this.height(node.left), this.height(node.right)); }

    cloneTree(node) {
        if (!node) return null;
        const cloned = new AVLNode(node.value);
        cloned.id = node.id;
        cloned.height = node.height;
        cloned.left = this.cloneTree(node.left);
        cloned.right = this.cloneTree(node.right);
        return cloned;
    }

    rotateRight(y, steps) {
        const x = y.left;
        const T2 = x.right;
        x.right = y;
        y.left = T2;
        this.updateHeight(y);
        this.updateHeight(x);
        steps.push({ type: "rotate-right", message: `Right rotation at node ${y.value}`, highlightedNodes: [x.id, y.id], tree: this.cloneTree(this.root) });
        return x;
    }

    rotateLeft(x, steps) {
        const y = x.right;
        const T2 = y.left;
        y.left = x;
        x.right = T2;
        this.updateHeight(x);
        this.updateHeight(y);
        steps.push({ type: "rotate-left", message: `Left rotation at node ${x.value}`, highlightedNodes: [x.id, y.id], tree: this.cloneTree(this.root) });
        return y;
    }

    insert(value) {
        const newSteps = [];
        this.root = this.insertNode(this.root, value, newSteps);
        this.calculatePositions();
        this.steps.push(...newSteps);
        return this.steps;
    }

    insertNode(node, value, steps) {
        if (!node) {
            const newNode = new AVLNode(value);
            steps.push({ type: "insert", message: `Inserted node ${value}`, highlightedNodes: [newNode.id], tree: this.cloneTree(this.root) });
            return newNode;
        }

        if (value < node.value) node.left = this.insertNode(node.left, value, steps);
        else if (value > node.value) node.right = this.insertNode(node.right, value, steps);
        else return node;

        this.updateHeight(node);
        const balance = this.getBalance(node);
        steps.push({ type: "balance-check", message: `Balance at node ${node.value}: ${balance}`, highlightedNodes: [node.id], tree: this.cloneTree(this.root) });

        if (balance > 1 && value < node.left.value) return this.rotateRight(node, steps);
        if (balance < -1 && value > node.right.value) return this.rotateLeft(node, steps);
        if (balance > 1 && value > node.left.value) { node.left = this.rotateLeft(node.left, steps); return this.rotateRight(node, steps); }
        if (balance < -1 && value < node.right.value) { node.right = this.rotateRight(node.right, steps); return this.rotateLeft(node, steps); }

        return node;
    }

    delete(value) {
        const newSteps = [];
        this.root = this.deleteNode(this.root, value, newSteps);
        this.calculatePositions();
        this.steps.push(...newSteps);
        return this.steps;
    }

    deleteNode(node, value, steps) {
        if (!node) return null;

        if (value < node.value) node.left = this.deleteNode(node.left, value, steps);
        else if (value > node.value) node.right = this.deleteNode(node.right, value, steps);
        else {
            steps.push({ type: "delete", message: `Deleting node ${node.value}`, highlightedNodes: [node.id], tree: this.cloneTree(this.root) });
            if (!node.left || !node.right) node = node.left || node.right;
            else {
                const temp = this.getMinValueNode(node.right);
                node.value = temp.value;
                node.right = this.deleteNode(node.right, temp.value, steps);
            }
        }

        if (!node) return null;

        this.updateHeight(node);
        const balance = this.getBalance(node);
        steps.push({ type: "balance-check", message: `Balance at node ${node.value}: ${balance}`, highlightedNodes: [node.id], tree: this.cloneTree(this.root) });

        if (balance > 1 && this.getBalance(node.left) >= 0) return this.rotateRight(node, steps);
        if (balance > 1 && this.getBalance(node.left) < 0) { node.left = this.rotateLeft(node.left, steps); return this.rotateRight(node, steps); }
        if (balance < -1 && this.getBalance(node.right) <= 0) return this.rotateLeft(node, steps);
        if (balance < -1 && this.getBalance(node.right) > 0) { node.right = this.rotateRight(node.right, steps); return this.rotateLeft(node, steps); }

        return node;
    }

    getMinValueNode(node) { while (node.left) node = node.left; return node; }

    calculatePositions() {
        if (!this.root) return;
        const width = 800, levelHeight = 80;
        this.assignPositions(this.root, width/2, 50, width/4, levelHeight);
    }

    assignPositions(node, x, y, xOffset, yOffset) {
        if (!node) return;
        node.x = x;
        node.y = y;
        if (node.left) this.assignPositions(node.left, x - xOffset, y + yOffset, xOffset/2, yOffset);
        if (node.right) this.assignPositions(node.right, x + xOffset, y + yOffset, xOffset/2, yOffset);
    }
}


class AVLVisualizer {
  constructor() {
      this.tree = new AVLTree();
      this.highlightedNodes = [];
      this.steps = [];
      this.initializeElements();
      this.attachEventListeners();
      this.renderTree();
  }

  initializeElements() {
      this.valueInput = document.getElementById("valueInput");
      this.insertBtn = document.getElementById("insertBtn");
      this.deleteBtn = document.getElementById("deleteBtn");
      this.resetBtn = document.getElementById("resetBtn");
      this.stepsCard = document.getElementById("stepsCard");
      this.stepsList = document.getElementById("stepsList");
      this.treeSvg = document.getElementById("treeSvg");
      this.emptyMessage = document.getElementById("emptyMessage");
  }

  attachEventListeners() {
      this.insertBtn.addEventListener("click", () => this.handleInsert());
      this.deleteBtn.addEventListener("click", () => this.handleDelete());
      this.resetBtn.addEventListener("click", () => this.resetTree());
      this.valueInput.addEventListener("keypress", (e) => { if (e.key === "Enter") this.handleInsert(); });
  }

  handleInsert() {
      const value = Number(this.valueInput.value);
      if (!isNaN(value)) {
          this.steps = this.tree.insert(value);
          this.updateStepsDisplay();
          this.renderTree();
          this.valueInput.value = "";
      }
  }

  handleDelete() {
      const value = Number(this.valueInput.value);
      if (!isNaN(value)) {
          this.steps = this.tree.delete(value);
          this.updateStepsDisplay();
          this.renderTree();
          this.valueInput.value = "";
      }
  }

  resetTree() {
      this.tree = new AVLTree();
      this.steps = [];
      this.highlightedNodes = [];
      this.updateStepsDisplay();
      this.renderTree();
  }

  updateStepsDisplay() {
    if (!this.tree.root) {
        this.stepsCard.style.display = "none";
        return;
    }
    if (this.steps.length === 0) {
        this.stepsList.innerHTML = "";
        this.stepsCard.style.display = "block";
        return;
    }
    this.stepsCard.style.display = "block";
    this.stepsList.innerHTML = "";
    this.steps.forEach(step => {
        const el = document.createElement("div");
        el.className = "step-item";
        el.innerHTML = `<span class="step-badge ${step.type}">${step.type}</span> ${step.message}`;
        this.stepsList.appendChild(el);
    });
}


  renderTree() {
      const old = this.treeSvg.querySelectorAll(".tree-element");
      old.forEach(e => e.remove());
      if (!this.tree.root) { this.emptyMessage.style.display = "block"; return; }
      this.emptyMessage.style.display = "none";
      this.renderNode(this.tree.root);
  }

  renderNode(node) {
      if (!node) return;
      if (node.left) { this.drawLine(node.x, node.y, node.left.x, node.left.y); this.renderNode(node.left); }
      if (node.right) { this.drawLine(node.x, node.y, node.right.x, node.right.y); this.renderNode(node.right); }

      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", node.x);
      circle.setAttribute("cy", node.y);
      circle.setAttribute("r", "25");
      circle.setAttribute("fill", "#3b82f6");
      circle.setAttribute("stroke", "#1f2937");
      circle.setAttribute("stroke-width", "2");
      circle.classList.add("tree-element");
      this.treeSvg.appendChild(circle);

      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", node.x);
      text.setAttribute("y", node.y + 5);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("fill", "white");
      text.setAttribute("font-size", "14");
      text.setAttribute("font-weight", "bold");
      text.textContent = node.value;
      text.classList.add("tree-element");
      this.treeSvg.appendChild(text);

      const balanceText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      balanceText.setAttribute("x", node.x + 40);
      balanceText.setAttribute("y", node.y - 10);
      balanceText.setAttribute("text-anchor", "middle");
      balanceText.setAttribute("font-size", "12");
      balanceText.setAttribute("font-weight", "bold");
      balanceText.textContent = this.tree.getBalance(node);
      balanceText.classList.add("tree-element");
      this.treeSvg.appendChild(balanceText);

      const heightText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      heightText.setAttribute("x", node.x + 40);
      heightText.setAttribute("y", node.y + 5);
      heightText.setAttribute("text-anchor", "middle");
      heightText.textContent = `h:${node.height}`;
      heightText.classList.add("tree-element");
      this.treeSvg.appendChild(heightText);
  }

  drawLine(x1, y1, x2, y2) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", "#374151");
      line.setAttribute("stroke-width", "2");
      line.classList.add("tree-element");
      this.treeSvg.appendChild(line);
  }
}

document.addEventListener("DOMContentLoaded", () => new AVLVisualizer());
