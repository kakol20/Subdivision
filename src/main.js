let state = 'start';

let weightsInput;

const points = [];
const newPoints = [];
const originalPoints = [];
const weights = [];

function setup() {
	createCanvas(windowWidth, windowHeight);
	strokeJoin(ROUND);

	let yLevel = 10;

	let splitButton = createButton('Split');
	splitButton.position(10, yLevel);
	splitButton.mousePressed(splitSolo);
	yLevel += splitButton.height + 5

	let averageButton = createButton('Average');
	averageButton.position(10, yLevel);
	averageButton.mousePressed(averageSolo);
	yLevel += averageButton.height + 5

	let subdivideButton = createButton('Subdivide');
	subdivideButton.position(10, yLevel);
	subdivideButton.mousePressed(subdivide);
	yLevel += subdivideButton.height + 5;

	weightsInput = createInput('1, 1');
	weightsInput.position(10, yLevel);
	yLevel += weightsInput.height + 10;

	let resetButton = createButton('Reset');
	resetButton.position(10, yLevel);
	resetButton.mousePressed(reset);
	reset();

	console.log(points);
	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	console.log(weights);

	newPoints.splice(0, newPoints.length, ...points);
}

let transitionStart = 0;
let transitionEnd = 0;
function draw() {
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
	generateShape(6, createVector(width / 2, height / 2), minRadius, maxRadius);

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