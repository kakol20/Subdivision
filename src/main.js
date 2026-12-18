let state = 'start';

let weightsInput;
let countInput;

let splitButton;
let averageButton;
let subdivideButton;
let resetButton;

const points = [];
const newPoints = [];
const originalPoints = [];
const weights = [];

let positionCheck = 0;

async function setup() {
	createCanvas(windowWidth, windowHeight);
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

	console.log(points);
	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	console.log(weights);

	newPoints.splice(0, newPoints.length, ...points);

	countInput = createInput(4, 'number');
	countInput.attribute('max', 36);
	countInput.attribute('min', 3);
	countInput.attribute('step', 1);
	// countInput.position(width - countInput.width, rightLevel);

	console.log(countInput);

	reset();

	state = 'start';

	positionCheck = countInput.size().width;
	console.log(positionCheck);
}

let transitionStart = 0;
let transitionEnd = 0;

function draw() {
	if (positionCheck !== countInput.size().width) {
		console.log(countInput.size().width);

		let rightLevel = 10;

		countInput.position(width - countInput.size().width - 10, rightLevel);
		rightLevel += countInput.size().height + 10;

		let leftLevel = 10;

		splitButton.position(10, leftLevel);
		leftLevel += splitButton.size().height + 5;

		averageButton.position(10, leftLevel);
		leftLevel += averageButton.size().height + 5;

		subdivideButton.position(10, leftLevel);
		leftLevel += subdivideButton.size().height + 5;

		weightsInput.position(10, leftLevel);
		leftLevel += weightsInput.size().height + 10;

		resetButton.position(10, leftLevel);

		positionCheck = countInput.size().width;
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
	}
}

function splitSolo() {
	state = 'start';
	split();
}

function split() {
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
	generateShape(countInput.value(), createVector(width / 2, height / 2), minRadius, maxRadius);

	state = 'start';
}

function generateShape(count, center, minRadius, maxRadius) {
	points.length = 0;
	if (count < 3) throw new Error("A shape needs at least 3 points.");
	const angleStep = (Math.PI * 2) / count;

	for (let i = 0; i < count; ++i) {
		const angle = angleStep * (i + (Math.random() - 0.5) * 0.4);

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