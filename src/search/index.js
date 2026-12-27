import { registerBlockType } from '@wordpress/blocks';
import { InspectorControls, useBlockProps } from '@wordpress/block-editor';
import {
	Disabled,
	PanelBody,
	RangeControl,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import ServerSideRender from '@wordpress/server-side-render';

import metadata from './block.json';
import './style.scss';

function Edit( { attributes, setAttributes } ) {
	return (
		<div { ...useBlockProps() }>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'soli-faq' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show topic filter', 'soli-faq' ) }
						checked={ attributes.showTopics }
						onChange={ ( showTopics ) =>
							setAttributes( { showTopics } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show the whole answer', 'soli-faq' ) }
						help={ __(
							'Off: the summary with a link to the answer.',
							'soli-faq'
						) }
						checked={ attributes.showAnswer }
						onChange={ ( showAnswer ) =>
							setAttributes( { showAnswer } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show date of last update', 'soli-faq' ) }
						checked={ attributes.showUpdated }
						onChange={ ( showUpdated ) =>
							setAttributes( { showUpdated } )
						}
					/>
					{ ! attributes.showAnswer && (
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __( 'Show "Read the answer" link', 'soli-faq' ) }
							checked={ attributes.showReadMore }
							onChange={ ( showReadMore ) =>
								setAttributes( { showReadMore } )
							}
						/>
					) }
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Questions per page', 'soli-faq' ) }
						help={ __( '0 shows all questions on one page.', 'soli-faq' ) }
						min={ 0 }
						max={ 50 }
						value={ attributes.perPage }
						onChange={ ( perPage ) =>
							setAttributes( { perPage: perPage ?? 0 } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<Disabled>
				<ServerSideRender
					block={ metadata.name }
					attributes={ attributes }
					skipBlockSupportAttributes
				/>
			</Disabled>
		</div>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
