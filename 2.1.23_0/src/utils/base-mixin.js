import { LitElement } from 'lit';
import { connect } from 'pwa-helpers/connect-mixin.js';
import { actions as actions$0 } from './../redux/actions.js';
import { store } from './../redux/store.js';

export const BaseMixin = subclass => class extends subclass {
  // Redux dispatch helpers
  dispatch(...args) {
		const actions = actions$0;

		// Action creator
		let [action] = args;
		if (typeof action === 'string') {
			if (typeof actions[action] !== 'function') {
				throw new TypeError(`PolymerRedux: <${this.constructor.is}> invalid action creator "${action}"`);
			}
			action = actions[action](...args.slice(1));
		}

		// Proxy async dispatch
		if (typeof action === 'function') {
			const originalAction = action;
			action = (...args) => {
				// Replace redux dispatch
				args.splice(0, 1, (...args) => {
					return this.dispatch(...args);
				});
				return originalAction(...args);
			};

			// Copy props from the original action to the proxy.
			// see https://github.com/tur-nr/polymer-redux/issues/98
			Object.keys(originalAction).forEach(prop => {
				action[prop] = originalAction[prop];
			});
		}

		return this.dispatchAction(action);
	}

	dispatchAction() {
		return store.dispatch.apply(store, arguments);
	}
}

export const BaseElement = connect(store)(BaseMixin(LitElement));
