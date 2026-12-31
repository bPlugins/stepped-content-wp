import { getBackgroundCSS, getColorsCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { prefix } from '../../utils/data';

// The faded (not yet reached) menu text adds an alpha channel, which only a #rrggbb(aa) colour can take
const getFadedHex = color => {
	const hex = sanitizeCSSValue(color);

	return /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(hex) ? `${hex.slice(0, 7)}aa` : '';
}

const Style = ({ attributes, id }) => {
	const { layout = {}, navBGColor, titleColor, remainingTimeColor, stepsBG, menu = {}, buttons = {} } = attributes;
	const { height } = layout;
	const { themeColor = '#1a73e8', textColor = '#212121' } = menu;
	const { back = {}, next = {}, done = {} } = buttons;

	const mainSl = `#${id}`;
	const navSl = `${mainSl} .stpNav`;
	const menuSl = `${mainSl} .stpMenu`;
	const menuLiSl = `${menuSl} ol li`;
	const numberCountLiSl = `${menuSl} .stpNumberCount li`;
	const controlsSl = `${mainSl} .stpStepsWrapper .stpStepsControls`;

	// Every attribute value goes through isValidCSS()/sanitizeCSSValue(): an empty or unsafe value prints nothing
	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			margin-top: 0;
			margin-bottom: 0;
		}
		${mainSl} .${prefix}{
			${isValidCSS('height', height)}
		}
		${navSl}{
			${isValidCSS('background', navBGColor)}
		}
		${navSl} h2{
			${isValidCSS('color', titleColor)}
		}
		${navSl} .stpRemainingTime{
			${isValidCSS('color', remainingTimeColor)}
		}
		${mainSl} .stpSection{
			${getBackgroundCSS(stepsBG) || ''}
		}
		${menuSl}{
			width: 295px;
		}
		${menuLiSl} a{
			${isValidCSS('color', getFadedHex(textColor))}
		}
		${menuLiSl}.stpComplete a, ${menuLiSl}.stpRunning a{
			${isValidCSS('color', textColor)}
		}
		${numberCountLiSl}.stpComplete a span::before, ${numberCountLiSl}.stpRunning a span::before{
			${isValidCSS('background-color', themeColor)}
		}

		${controlsSl} .stpPrevBtn{
			${getColorsCSS(back?.colors)}
		}
		${controlsSl} .stpNextBtn{
			${getColorsCSS(next?.colors)}
		}
		${controlsSl} .stpDoneBtn{
			${getColorsCSS(done?.colors)}
		}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;
