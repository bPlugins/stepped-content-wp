import { useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';

import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { clockIcon, menuIcon, closeIcon } from '../../../utils/icons';
import { onSpaceKey } from '../../../utils/functions';

const SteppedContent = ({ attributes, useStep, children }) => {
	const { data, title, isDoneBtn, doneBtnLink } = attributes;

	// javascript:, data: and other unsafe schemes never reach the href
	const doneHref = sanitizeURL(doneBtnLink) || '#';

	const { step, onSetStep, minuteText, secondText } = useStep;

	const [mobileMenuActive, setMobileMenuActive] = useState('');

	const remainingText = minuteText ? sprintf(
		/* translators: 1: Remaining minutes (e.g. "2 minutes"), 2: Remaining seconds (e.g. "30 seconds"). */
		__('%1$s and %2$s', 'stepped-content'),
		minuteText,
		secondText
	) : secondText;

	return <div className='stpContent'>
		<nav className='stpNav'>
			{mobileMenuActive ? <a href='#' role='button' aria-expanded='true' className='stpMenuClose' title={__('Close Menu', 'stepped-content')} aria-label={__('Close Menu', 'stepped-content')} onClick={e => {
				e.preventDefault();
				setMobileMenuActive('');
			}} onKeyDown={e => onSpaceKey(e, () => setMobileMenuActive(''))}>{closeIcon}</a> : <a href='#' role='button' aria-expanded='false' className='stpMenuOpen' title={__('Open Menu', 'stepped-content')} aria-label={__('Open Menu', 'stepped-content')} onClick={e => {
				e.preventDefault();
				setMobileMenuActive('stpActive');
			}} onKeyDown={e => onSpaceKey(e, () => setMobileMenuActive('stpActive'))}>{menuIcon}</a>}

			<h2>{title}</h2>

			<div className='stpRemainingTime'>
				{clockIcon}
				{remainingText}
			</div>
		</nav>

		<div className='stpSection' onClick={() => setMobileMenuActive('')}>
			<nav className={`stpMenu ${mobileMenuActive}`} aria-label={__('Steps', 'stepped-content')}>
				<ol className='stpNumberCount'>
					{data.length ? data.map((d) => <li key={d.step} className={d.step === step ? 'stpRunning' : d.step < step ? 'stpComplete' : ''}>
						<a href='#' role='button' aria-current={d.step === step ? 'step' : undefined} onClick={e => {
							e.preventDefault();
							onSetStep(d.step);
						}} onKeyDown={e => onSpaceKey(e, () => onSetStep(d.step))}>
							<span>{d.title}</span>
						</a>
					</li>) : <li><a>{__('Please add a step!', 'stepped-content')}</a></li>}
				</ol>

				{/* <+ */}
			</nav>

			<div className='stpStepsWrapper'>
				{children}

				<div className='stpStepsControls'>
					<div className='stpControlsInner'>
						{1 < step && <button className='stpControlBtn stpPrevBtn' title={__('Previous step', 'stepped-content')} onClick={() => onSetStep(step - 1)}>
							{__('Back', 'stepped-content')}
						</button>}

						{step === data.length && isDoneBtn && <a href={doneHref} className='stpControlBtn stpDoneBtn' title={__('Document Complete', 'stepped-content')}>{__('Done', 'stepped-content')}</a>}

						{step < data.length && <button className='stpControlBtn stpNextBtn' title={__('Next step', 'stepped-content')} onClick={() => onSetStep(step + 1)}>
							{__('Next', 'stepped-content')}
						</button>}
					</div>
				</div>
			</div> {/* Steps Wrapper */}
		</div>
	</div>
}
export default SteppedContent;