let state = 'start';

let weightsInput;

// #fdff64
// #ae714f

const points = [];
const originalPoints = [];
const weights = [];

function setup() {
	createCanvas(windowWidth, windowHeight);

	let yLevel = 10;

	let splitButton = createButton('Split');
	splitButton.position(10, yLevel);
	splitButton.mousePressed(split);
	yLevel += splitButton.height + 5

	let averageButton = createButton('Average');
	averageButton.position(10, yLevel);
	averageButton.mousePressed(average);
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

	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	console.log(weights);
}

function draw() {
	if (state === 'start') {
		background(28);

		drawOriginal();

		state = 'idle';
	}
}

function split() {
	// state = 'split';
}

function average() {
	// state = 'average';
	weights.splice(0, weights.length, ...(weightsInput.value().split(',').map(Number)));
	console.log(weights);
}

function subdivide() {
	split();
	average();
}


function reset() {
	const maxRadius = (Math.min(width, height) / 2) - 10;
	const minRadius = maxRadius / 2;
	generateShape(4, createVector(width / 2, height / 2), minRadius, maxRadius);

	state = 'start';
}

function generateShape(count, center, minRadius, maxRadius) {
	points.length = 0;
	console.log(count, center, minRadius, maxRadius);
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
}

function drawOriginal() {
	stroke('#fdff64');
	strokeWeight(4);

	for (let i = 0; i < originalPoints.length; ++i) {
		const next = (i + 1) % originalPoints.length;
		line(
			originalPoints[i].x, originalPoints[i].y,
			originalPoints[next].x, originalPoints[next].y
		);
	}

	ellipseMode(RADIUS);
	fill('#fdff64');
	strokeWeight(2);
	stroke(0);

	for (let i = 0; i < originalPoints.length; ++i) {
		circle(originalPoints[i].x, originalPoints[i].y, 8);
	}
}