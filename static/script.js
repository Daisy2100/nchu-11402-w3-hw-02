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

evaluateBtn.addEventListener('click', async () =>
{
    evaluateBtn.disabled = true;
    updateStatus("Evaluating policy...");

    try
    {
        const response = await fetch('/evaluate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                n: n,
                start: gridState.start,
                end: gridState.end,
                obstacles: gridState.obstacles
            })
        });

        const data = await response.json();
        renderResults(data.policy, data.values);
        updateStatus("Evaluation complete! 顯示隨機行動和價值。");
    } catch (e)
    {
        console.error(e);
        updateStatus("Error during evaluation.");
    } finally
    {
        evaluateBtn.disabled = false;
    }
});

function resetGridState()
{
    gridState = { start: null, end: null, obstacles: [] };
    step = 'start';
    maxObstacles = n - 2;
    evaluateBtn.disabled = true;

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

            // To make coordinates clear, we can show them or leave blank
            // content.innerHTML = `<span style="color:#ddd; font-size:10px;">${r},${c}</span>`;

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
            updateStatus("Map setup complete. Click 'Evaluate Policy'.");
            evaluateBtn.disabled = false;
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
            updateStatus("Map setup complete. Click 'Evaluate Policy'.");
            evaluateBtn.disabled = false;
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
