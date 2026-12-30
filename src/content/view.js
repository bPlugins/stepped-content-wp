import { useCallback, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import useStep from '../utils/useStep';
import Style from './Components/Common/Style';
import SteppedContent from './Components/Common/SteppedContent';

// The id goes into the <style> selectors, so only the ids render.php prints (or one made here) are used
const SAFE_ID = /^stpContent-\d+$/;

document.addEventListener('DOMContentLoaded', () => {
	const stpContentEls = document.querySelectorAll('.wp-block-stp-content');
	stpContentEls.forEach((stpContentEl, index) => {
		let attributes;
		try {
			({ attributes } = JSON.parse(stpContentEl.dataset.props || '{}'));
		} catch {
			return; // A broken block stays as it is and the others still load
		}
		if (!attributes || !Array.isArray(attributes.data)) {
			return;
		}

		if (!SAFE_ID.test(stpContentEl.id)) {
			stpContentEl.id = `stpContent-${900000 + index}`;
		}
		const { id } = stpContentEl;

		// The steps the server rendered. They are moved, node by node, into the steps area; their HTML is never re-parsed.
		const sourceEl = stpContentEl.querySelector(':scope > .stpStepsSource');
		const stepNodes = sourceEl ? [...sourceEl.childNodes] : [];
		sourceEl?.remove();

		createRoot(stpContentEl).render(<>
			<Style attributes={attributes} id={id} />

			<RenderSteppedContent attributes={attributes} stepNodes={stepNodes} />
		</>);

		stpContentEl.removeAttribute('data-props');
	});
});

const RenderSteppedContent = ({ attributes, stepNodes }) => {
	const { data } = attributes;
	const stepsRef = useRef(null);

	// Runs when the steps area mounts, before useStep's effect looks for the steps
	const setStepsEl = useCallback(el => {
		stepsRef.current = el;
		if (el && !el.childNodes.length) {
			el.append(...stepNodes);
		}
	}, []);

	const { step, onSetStep, minuteText, secondText } = useStep(data, () => stepsRef.current?.querySelectorAll(':scope > div.stpStep'));

	return <SteppedContent attributes={attributes} useStep={{ step, onSetStep, minuteText, secondText }}>
		<div className='stpSteps' ref={setStepsEl} />
	</SteppedContent>
}
