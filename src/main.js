let state = 'start';

let weightsInput;

// #fdff64
// #ae714f

const points = [];
const originalPoints = [];

function setup() {
	createCanvas(windowWidth, windowHeight);

	let splitButton = createButton('Split');
	splitButton.position(10, 10);
	splitButton.mousePressed(split);
	console.log(splitButton);

	let averageButton = createButton('Average');
	averageButton.position(10, splitButton.height + 15);
	averageButton.mousePressed(average);
	console.log(averageButton);

	weightsInput = createInput('1, 1');
	weightsInput.position(10, splitButton.height + averageButton.height + 20);

	const maxRadius = (Math.min(width, height) / 2) - 10;
	const minRadius = maxRadius / 2;
	generateShape(4, createVector(width / 2, height / 2), minRadius, maxRadius);
	console.log(points);
	originalPoints.splice(0, originalPoints.length, ...points);
	console.log(originalPoints);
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
}

function generateShape(count, center, minRadius, maxRadius) {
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