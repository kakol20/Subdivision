let state = 'start';

let weightsInput;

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
}

function draw() {
	if (state === 'start') {
		background(28);
		console.log(state);

		state = 'idle';
	}
}

function split() {
	state = 'split';
}

function average() {
	state = 'average';
}