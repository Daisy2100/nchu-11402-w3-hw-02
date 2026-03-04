let n = 5;
let step = 'init'; // init -> start -> end -> obstacle -> done
let gridState = {
    start: null,
    end: null,
    obstacles: []
};
let maxObstacles = 0;

const sizeInput = document.getElementById('grid-size');
const generateBtn = document.getElementById('generate-btn');
const evaluateBtn = document.getElementById('evaluate-btn');
const valueIterBtn = document.getElementById('value-iter-btn');
const statusMsg = document.getElementById('status-message');
const gridContainer = document.getElementById('grid-container');

generateBtn.addEventListener('click', () =>
{
    let size = parseInt(sizeInput.value);
    if (isNaN(size) || size < 5 || size > 9)
    {
        alert("Please enter a valid size between 5 and 9.");
        return;
    }
    n = size;
    resetGridState();
});

const actions = ['U', 'D', 'L', 'R'];
const dr = { 'U': -1, 'D': 1, 'L': 0, 'R': 0 };
const dc = { 'U': 0, 'D': 0, 'L': -1, 'R': 1 };

function evaluatePolicyLocally(nSize, startPos, endPos, obsList)
{
    let policy = Array(nSize).fill().map(() => Array(nSize).fill(''));
    let values = Array(nSize).fill().map(() => Array(nSize).fill(0.0));

    let obsSet = new Set(obsList.map(o => `${ o[0] },${ o[1] }`));
    let endStr = `${ endPos[0] },${ endPos[1] }`;

    // Initialize random policy
    for (let r = 0; r < nSize; r++)
    {
        for (let c = 0; c < nSize; c++)
        {
            let posStr = `${ r },${ c }`;
            if (posStr === endStr || obsSet.has(posStr))
            {
                continue;
            }
            policy[r][c] = actions[Math.floor(Math.random() * actions.length)];
        }
    }

    // Iterative policy evaluation
    const gamma = 0.9;
    const reward = -1.0;
    const theta = 1e-4;

    while (true)
    {
        let delta = 0;
        let newValues = values.map(row => [...row]);

        for (let r = 0; r < nSize; r++)
        {
            for (let c = 0; c < nSize; c++)
            {
                let posStr = `${ r },${ c }`;
                if (posStr === endStr || obsSet.has(posStr))
                {
                    continue;
                }

                let a = policy[r][c];
                let nr = r + dr[a];
                let nc = c + dc[a];

                // Check bounds and obstacles
                if (nr < 0 || nr >= nSize || nc < 0 || nc >= nSize || obsSet.has(`${ nr },${ nc }`))
                {
                    nr = r;
                    nc = c; // stay in current state
                }

                let v = values[r][c];
                let next_v = values[nr][nc];
                newValues[r][c] = reward + gamma * next_v;
                delta = Math.max(delta, Math.abs(v - newValues[r][c]));
            }
        }

        values = newValues;
        if (delta < theta)
        {
            break;
        }
    }

    // Format values
    let formattedValues = [];
    for (let r = 0; r < nSize; r++)
    {
        let rowVals = [];
        for (let c = 0; c < nSize; c++)
        {
            let posStr = `${ r },${ c }`;
            if (posStr === endStr)
            {
                rowVals.push("0.00");
            } else if (obsSet.has(posStr))
            {
                rowVals.push("");
            } else
            {
                rowVals.push(values[r][c].toFixed(2));
            }
        }
        formattedValues.push(rowVals);
    }

    return { policy: policy, values: formattedValues };
}

function evaluateValueIterationLocally(nSize, startPos, endPos, obsList)
{
    let policy = Array(nSize).fill().map(() => Array(nSize).fill(''));
    let values = Array(nSize).fill().map(() => Array(nSize).fill(0.0));

    let obsSet = new Set(obsList.map(o => `${ o[0] },${ o[1] }`));
    let endStr = `${ endPos[0] },${ endPos[1] }`;

    const gamma = 0.9;
    const reward = -1.0;
    const theta = 1e-4;

    while (true)
    {
        let delta = 0;
        let newValues = values.map(row => [...row]);

        for (let r = 0; r < nSize; r++)
        {
            for (let c = 0; c < nSize; c++)
            {
                let posStr = `${ r },${ c }`;
                if (posStr === endStr || obsSet.has(posStr))
                {
                    continue;
                }

                let v = values[r][c];
                let maxVal = -Infinity;

                for (let a of actions)
                {
                    let nr = r + dr[a];
                    let nc = c + dc[a];

                    if (nr < 0 || nr >= nSize || nc < 0 || nc >= nSize || obsSet.has(`${ nr },${ nc }`))
                    {
                        nr = r;
                        nc = c; // stay
                    }
                    let expectedVal = reward + gamma * values[nr][nc];
                    if (expectedVal > maxVal)
                    {
                        maxVal = expectedVal;
                    }
                }

                newValues[r][c] = maxVal;
                delta = Math.max(delta, Math.abs(v - newValues[r][c]));
            }
        }

        values = newValues;
        if (delta < theta)
        {
            break;
        }
    }

    for (let r = 0; r < nSize; r++)
    {
        for (let c = 0; c < nSize; c++)
        {
            let posStr = `${ r },${ c }`;
            if (posStr === endStr || obsSet.has(posStr))
            {
                continue;
            }

            let bestA = '';
            let maxVal = -Infinity;

            for (let a of actions)
            {
                let nr = r + dr[a];
                let nc = c + dc[a];

                if (nr < 0 || nr >= nSize || nc < 0 || nc >= nSize || obsSet.has(`${ nr },${ nc }`))
                {
                    nr = r;
                    nc = c; // stay
                }

                let expectedVal = reward + gamma * values[nr][nc];
                if (expectedVal > maxVal + 1e-9) // small epsilon
                {
                    maxVal = expectedVal;
                    bestA = a;
                }
            }
            policy[r][c] = bestA;
        }
    }

    let formattedValues = [];
    for (let r = 0; r < nSize; r++)
    {
        let rowVals = [];
        for (let c = 0; c < nSize; c++)
        {
            let posStr = `${ r },${ c }`;
            if (posStr === endStr)
            {
                rowVals.push("0.00");
            } else if (obsSet.has(posStr))
            {
                rowVals.push("");
            } else
            {
                rowVals.push(values[r][c].toFixed(2));
            }
        }
        formattedValues.push(rowVals);
    }

    return { policy: policy, values: formattedValues };
}

evaluateBtn.addEventListener('click', () =>
{
    evaluateBtn.disabled = true;
    valueIterBtn.disabled = true;
    updateStatus("Evaluating random policy...");

    try
    {
        const data = evaluatePolicyLocally(n, gridState.start, gridState.end, gridState.obstacles);
        renderResults(data.policy, data.values);
        updateStatus("Random Policy Eval complete!");
    } catch (e)
    {
        console.error(e);
        updateStatus("Error during evaluation.");
    } finally
    {
        evaluateBtn.disabled = false;
        valueIterBtn.disabled = false;
    }
});

valueIterBtn.addEventListener('click', () =>
{
    evaluateBtn.disabled = true;
    valueIterBtn.disabled = true;
    updateStatus("Running Value Iteration...");

    try
    {
        const data = evaluateValueIterationLocally(n, gridState.start, gridState.end, gridState.obstacles);
        renderResults(data.policy, data.values);
        updateStatus("Value Iteration complete! 顯示最佳政策行動和最佳價值。");
    } catch (e)
    {
        console.error(e);
        updateStatus("Error during evaluation.");
    } finally
    {
        evaluateBtn.disabled = false;
        valueIterBtn.disabled = false;
    }
});

function resetGridState()
{
    gridState = { start: null, end: null, obstacles: [] };
    step = 'start';
    maxObstacles = n - 2;
    evaluateBtn.disabled = true;
    valueIterBtn.disabled = true;

    gridContainer.innerHTML = '';
    gridContainer.style.gridTemplateColumns = `repeat(${ n }, var(--cell-size))`;
    gridContainer.style.gridTemplateRows = `repeat(${ n }, var(--cell-size))`;

    for (let r = 0; r < n; r++)
    {
        for (let c = 0; c < n; c++)
        {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.id = `cell-${ r }-${ c }`;
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.addEventListener('click', () => onCellClick(r, c));

            const content = document.createElement('div');
            content.classList.add('cell-content');
            content.id = `content-${ r }-${ c }`;

            cell.appendChild(content);
            gridContainer.appendChild(cell);
        }
    }

    updateStatus("Step 1: Click a cell to set Start (Green).");
}

function onCellClick(r, c)
{
    if (step === 'start')
    {
        gridState.start = [r, c];
        document.getElementById(`cell-${ r }-${ c }`).classList.add('start');
        step = 'end';
        updateStatus("Step 2: Click a cell to set End (Red).");
    } else if (step === 'end')
    {
        if (r === gridState.start[0] && c === gridState.start[1]) return;
        gridState.end = [r, c];
        document.getElementById(`cell-${ r }-${ c }`).classList.add('end');
        step = 'obstacle';

        if (maxObstacles > 0)
        {
            updateStatus(`Step 3: Click cells to set ${ maxObstacles } Obstacles (Gray).`);
        } else
        {
            step = 'done';
            updateStatus("Map setup complete. Click an Evaluation Method.");
            evaluateBtn.disabled = false;
            valueIterBtn.disabled = false;
        }
    } else if (step === 'obstacle')
    {
        if (r === gridState.start[0] && c === gridState.start[1]) return;
        if (r === gridState.end[0] && c === gridState.end[1]) return;

        // Check if already obstacle
        const isObs = gridState.obstacles.some(o => o[0] === r && o[1] === c);
        if (isObs) return;

        gridState.obstacles.push([r, c]);
        document.getElementById(`cell-${ r }-${ c }`).classList.add('obstacle');

        const remaining = maxObstacles - gridState.obstacles.length;
        if (remaining > 0)
        {
            updateStatus(`Step 3: Click cells to set ${ remaining } more Obstacles (Gray).`);
        } else
        {
            step = 'done';
            updateStatus("Map setup complete. Click an Evaluation Method.");
            evaluateBtn.disabled = false;
            valueIterBtn.disabled = false;
        }
    }
}

function updateStatus(msg)
{
    statusMsg.textContent = msg;
}

const actionSymbols = {
    'U': '↑',
    'D': '↓',
    'L': '←',
    'R': '→',
    '': ''
};

function renderResults(policy, values)
{
    for (let r = 0; r < n; r++)
    {
        for (let c = 0; c < n; c++)
        {
            const content = document.getElementById(`content-${ r }-${ c }`);
            content.innerHTML = ''; // clear

            const act = policy[r][c];
            const val = values[r][c];

            if (val !== undefined && val !== null && val !== "")
            {
                if (act !== '')
                {
                    const arrowDiv = document.createElement('div');
                    arrowDiv.classList.add('action-arrow');
                    arrowDiv.textContent = actionSymbols[act];
                    content.appendChild(arrowDiv);
                }

                const valDiv = document.createElement('div');
                valDiv.classList.add('state-value');
                valDiv.textContent = `V=${ val }`;
                content.appendChild(valDiv);
            }
        }
    }
}

// Initial state display
updateStatus("Enter size (5-9) and generate map.");
