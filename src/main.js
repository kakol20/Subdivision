let state = 'start';

let splitButton;
let averageButton;
let subdivideButton;
let resetButton;

let countInput;
let modeSelect;

let weightsInput;
let weightsSpan;

const points = [];
const newPoints = [];
const originalPoints = [];
const weights = [];

let positionCheck = 0;

let cnv;

async function setup() {
	cnv = createCanvas(windowWidth, windowHeight);
	strokeJoin(ROUND);

	splitButton = createButton('Split');
	splitButton.mousePressed(splitSolo);

	averageButton = createButton('Average');
	averageButton.mousePressed(averageSolo);

	subdivideButton = createButton('Subdivide');
	subdivideButton.mousePressed(subdivide);

	weightsInput = createInput('1, 1');

	resetButton = createButton('Reset');
	resetButton.mousePressed(reset);

	weightsSpan = createSpan('Weights');

	console.log(points);
	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	console.log(weights);

	newPoints.splice(0, newPoints.length, ...points);

	countInput = createInput(4, 'number');
	countInput.attribute('max', 36);
	countInput.attribute('min', 3);
	countInput.attribute('step', 1);
	// countInput.position(width - countInput.width, rightLevel);

	modeSelect = createSelect();
	modeSelect.option('Random');
	modeSelect.option('Draw');
	modeSelect.selected('Random');
	modeSelect.changed(reset);

	console.log(countInput);

	reset();

	state = 'start';

	positionCheck = modeSelect.size().width;
	console.log(positionCheck);
}

let transitionStart = 0;
let transitionEnd = 0;

function draw() {
	if (positionCheck !== modeSelect.size().width) {
		// console.log(countInput.size().width);

		let rightLevel = 10;

		countInput.position(width - countInput.size().width - 10, rightLevel);
		rightLevel += countInput.size().height + 5;
		countInput.changed(reset);

		modeSelect.position(width - modeSelect.size().width - 10, rightLevel);
		rightLevel += modeSelect.size().height + 5;

		let leftLevel = 10;

		splitButton.position(10, leftLevel);
		leftLevel += splitButton.size().height + 5;

		averageButton.position(10, leftLevel);
		leftLevel += averageButton.size().height + 5;

		subdivideButton.position(10, leftLevel);
		leftLevel += subdivideButton.size().height + 5;

		weightsInput.position(weightsSpan.size().width + 10 + 5, leftLevel);
		weightsInput.size(100);
		const weightsYLevel = (Math.max(weightsSpan.size().height, weightsInput.size().height) - 
			Math.min(weightsSpan.size().height, weightsInput.size().height)) / 2;
		weightsSpan.position(10, leftLevel + weightsYLevel);

		leftLevel += Math.max(weightsSpan.size().height, weightsInput.size().height) + 10;

		resetButton.position(10, leftLevel);

		positionCheck = modeSelect.size().width;
	}

	if (state === 'start') {
		background(28);

		drawPoints();
		drawOriginal();

		state = 'idle';
	} else if (state === 'transitionStart') {
		transitionStart = Date.now();
		transitionEnd = transitionStart + 1000;

		// console.log(transitionStart, transitionEnd);
		state = 'transition';
	} else if (state === 'transition') {
		background(28);
		drawPoints(transitionStart, transitionEnd);
		drawOriginal();

		if (Date.now() >= transitionEnd) {
			state = 'idle';
			points.splice(0, points.length, ...newPoints);
		}
	} else if (state === 'fewPoints') {
		background(28);
		drawOriginal();
		state = 'idle';
	}
}

function mouseClicked(event) {
	if (event.target !== cnv.elt) {
		return;
	}

	if (modeSelect.selected() !== 'Draw') return;

	originalPoints.push(createVector(mouseX, mouseY));
	points.splice(0, points.length, ...originalPoints);
	newPoints.splice(0, newPoints.length, ...originalPoints);

	if (originalPoints.length >= 3) {
		state = 'start';
	} else {
		state = 'fewPoints';
	}

}

function splitSolo() {
	state = 'start';
	split();
}

function split() {
	if (originalPoints.length < 3) {
		state = 'idle';
		return;
	}

	// state = 'split';
	points.splice(0, points.length, ...newPoints);
	const length = points.length;
	for (let i = length - 1; i >= 0; --i) {
		const current = points[i];
		const next = points[(i + 1) % length];

		// A.splice(i + 1, 0, (current + next) / 2);
		points.splice(i + 1, 0, p5.Vector.lerp(current, next, 0.5));
	}
	// console.log(points);
}

function averageSolo() {
	state = 'transitionStart';
	average();
}

function average() {
	if (originalPoints.length < 3) {
		state = 'idle';
		return;
	}

	// state = 'average';
	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	// console.log(weights);

	const weightsMid = Math.round(weights.length / 2) - 1;
	const weightsSum = weights.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

	const replace = [];
	for (let i = 0; i < points.length; ++i) {
		let sum = createVector(0, 0);
		for (let j = 0; j < weights.length; ++j) {
			const index = posMod((j - weightsMid) + i, points.length);

			sum.add(p5.Vector.mult(points[index], weights[j]));
		}
		sum.div(weightsSum);
		replace.push(sum.copy());
	}
	newPoints.splice(0, newPoints.length, ...replace);
}

function subdivide() {
	state = 'transitionStart';
	split();
	average();
}

function reset() {
	const maxRadius = (Math.min(width, height) / 2) - 10;
	const minRadius = maxRadius / 10;

	if (modeSelect.selected() === 'Draw') {
		points.length = 0;
		originalPoints.length = 0;
		newPoints.length = 0;
	} else {
		generateShape(countInput.value(), createVector(width / 2, height / 2), minRadius, maxRadius);
		// generateShape(countInput.value(), createVector(width / 2, height / 2), maxRadius, maxRadius);
		state = 'start';
	}

	if (originalPoints.length >= 3) {
		state = 'start';
	} else {
		state = 'idle';
		background(28);
	}

}

function generateShape(count, center, minRadius, maxRadius) {
	points.length = 0;
	if (count < 3) throw new Error("A shape needs at least 3 points.");
	const angleStep = (Math.PI * 2) / count;

	for (let i = 0; i < count; ++i) {
		const angle = angleStep * (i + (Math.random() - 0.5) * 0.4);
		// const angle = angleStep * i;

		// Random distance from the centre
		const radius = minRadius + Math.random() * (maxRadius - minRadius);

		points.push(createVector(
			center.x + Math.cos(angle) * radius,
			center.y + Math.sin(angle) * radius
		));
	}

	// console.log(points);
	originalPoints.splice(0, originalPoints.length, ...points);
	newPoints.splice(0, newPoints.length, ...points);
}

function drawOriginal() {
	// #fdff64
	stroke('#fdff64C0');
	strokeWeight(4);
	noFill();

	beginShape();
	for (let i = 0; i < originalPoints.length; ++i) {
		vertex(originalPoints[i].x, originalPoints[i].y);
	}
	endShape(CLOSE);

	ellipseMode(RADIUS);
	fill('#fdff64');
	strokeWeight(2);
	stroke(0);

	for (let i = 0; i < originalPoints.length; ++i) {
		circle(originalPoints[i].x, originalPoints[i].y, 8);
	}
}

function drawPoints(start = 0, end = 0) {
	let t = 1;
	if (start > 0) {
		const current = Date.now();

		t = (current - start) / (end - start);

		t = t > 1 ? 1 : t;
	}

	// #ae714f
	stroke('#ae714f');
	strokeWeight(2);
	noFill();

	// const transition = [];
	// transition.splice(0, transition.length, ...points); // temporary no transition

	beginShape();
	for (let i = 0; i < newPoints.length; ++i) {
		const visual = p5.Vector.lerp(points[i], newPoints[i], t);
		vertex(visual.x, visual.y);
	}
	endShape(CLOSE);
}

function posMod(x, n) {
	return ((x % n) + n) % n;
}