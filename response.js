console.log('Date: 2026/12/31 13:50:32');
console.log('Version: dev.1171958');
console.log('response.dev.bundle.js');
console.log(' iRingo: 🌤 WeatherKit β');
/* https://NSRingo.github.io/guide/Weather/weather-kit */
/**
 * 当前运行平台名称（脚本平台优先，模块系统次之）。
 * Current runtime platform name (script platform first, module system second).
 *
 * 识别顺序:
 * Detection order:
 * 1) `$task` -> Quantumult X
 * 2) `$loon` -> Loon
 * 3) `$rocket` -> Shadowrocket
 * 4) `Egern` -> Egern
 * 5) `$environment["surge-version"]` -> Surge
 * 6) `$environment["stash-version"]` -> Stash
 * 7) `Cloudflare` -> Worker
 * 8) `process.versions.node` -> Node.js
 * 9) 默认回落 -> undefined
 *    default fallback -> undefined
 *
 * 说明:
 * Notes:
 * - 使用 `'key' in globalThis`，避免 `Object.keys` 对不可枚举全局变量漏检。
 * - Use `'key' in globalThis` to avoid missing non-enumerable globals with `Object.keys`.
 *
 * @type {("Quantumult X" | "Loon" | "Shadowrocket" | "Egern" | "Surge" | "Stash" | "Worker" | "Node.js" | undefined)}
 */
const $app = function $app() {
	const has = key => key in globalThis;
	switch (true) {
		case has("$task"):
			return "Quantumult X";
		case has("$loon"):
			return "Loon";
		case has("$rocket"):
			return "Shadowrocket";
		case has("Egern"):
			return "Egern";
		case Boolean(globalThis.$environment?.["surge-version"]):
			return "Surge";
		case Boolean(globalThis.$environment?.["stash-version"]):
			return "Stash";
		case has("Cloudflare"):
			//case has("ServiceWorkerGlobalScope") && has("self") && has("caches") && has("scheduler"):
			return "Worker";
		case Boolean(globalThis.process?.versions?.node):
			return "Node.js";
		default:
			return undefined;
	}
}();

/**
 * 统一日志工具，兼容各脚本平台、Worker 与 Node.js。
 * Unified logger compatible with script platforms, Worker, and Node.js.
 *
 * logLevel 用法:
 * logLevel usage:
 * - 可读: `Console.logLevel` 返回 `OFF|ERROR|WARN|INFO|DEBUG|ALL`
 * - Read: `Console.logLevel` returns `OFF|ERROR|WARN|INFO|DEBUG|ALL`
 * - 可写: 数字 `0~5` 或字符串 `off/error/warn/info/debug/all`
 * - Write: number `0~5` or string `off/error/warn/info/debug/all`
 *
 * @example
 * Console.logLevel = "debug";
 * Console.debug("only shown when level >= DEBUG");
 * Console.logLevel = 2; // WARN
 */
class Console {
	static #counts = new Map([]);
	static #groups = [];
	static #times = new Map([]);

	/**
	 * 清空控制台（当前为空实现）。
	 * Clear console (currently a no-op).
	 *
	 * @returns {void}
	 */
	static clear = () => {};

	/**
	 * 增加计数器并打印当前值。
	 * Increment counter and print the current value.
	 *
	 * @param {string} [label="default"] 计数器名称 / Counter label.
	 * @returns {void}
	 */
	static count = (label = "default") => {
		switch (Console.#counts.has(label)) {
			case true:
				Console.#counts.set(label, Console.#counts.get(label) + 1);
				break;
			case false:
				Console.#counts.set(label, 0);
				break;
		}
		Console.log(`${label}: ${Console.#counts.get(label)}`);
	};

	/**
	 * 重置计数器。
	 * Reset a counter.
	 *
	 * @param {string} [label="default"] 计数器名称 / Counter label.
	 * @returns {void}
	 */
	static countReset = (label = "default") => {
		switch (Console.#counts.has(label)) {
			case true:
				Console.#counts.set(label, 0);
				Console.log(`${label}: ${Console.#counts.get(label)}`);
				break;
			case false:
				Console.warn(`Counter "${label}" doesn’t exist`);
				break;
		}
	};

	/**
	 * 输出调试日志。
	 * Print debug logs.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static debug = (...msg) => {
		if (Console.#level < 4) return;
		msg = msg.map(m => `🅱️ ${m}`);
		Console.log(...msg);
	};

	/**
	 * 输出错误日志。
	 * Print error logs.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static error(...msg) {
		if (Console.#level < 1) return;
		switch ($app) {
			case "Surge":
			case "Loon":
			case "Stash":
			case "Egern":
			case "Shadowrocket":
			case "Quantumult X":
			default:
				msg = msg.map(m => `❌ ${m}`);
				break;
			case "Worker":
			case "Node.js":
				msg = msg.map(m => `❌ ${m?.stack ?? m}`);
				break;
		}
		Console.log(...msg);
	}

	/**
	 * `error` 的别名。
	 * Alias of `error`.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static exception = (...msg) => Console.error(...msg);

	/**
	 * 进入日志分组。
	 * Enter a log group.
	 *
	 * @param {string} label 分组名 / Group label.
	 * @returns {number}
	 */
	static group = label => Console.#groups.unshift(label);

	/**
	 * 退出日志分组。
	 * Exit the latest log group.
	 *
	 * @returns {*}
	 */
	static groupEnd = () => Console.#groups.shift();

	/**
	 * 输出信息日志。
	 * Print info logs.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static info(...msg) {
		if (Console.#level < 3) return;
		msg = msg.map(m => `ℹ️ ${m}`);
		Console.log(...msg);
	}

	static #level = 3;

	/**
	 * 获取日志级别文本。
	 * Get current log level text.
	 *
	 * @returns {"OFF"|"ERROR"|"WARN"|"INFO"|"DEBUG"|"ALL"}
	 */
	static get logLevel() {
		switch (Console.#level) {
			case 0:
				return "OFF";
			case 1:
				return "ERROR";
			case 2:
				return "WARN";
			case 3:
			default:
				return "INFO";
			case 4:
				return "DEBUG";
			case 5:
				return "ALL";
		}
	}

	/**
	 * 设置日志级别。
	 * Set current log level.
	 *
	 * @param {number|string} level 级别值 / Level value.
	 */
	static set logLevel(level) {
		switch (typeof level) {
			case "string":
				level = level.toLowerCase();
				break;
			case "number":
				break;
			case "undefined":
			default:
				level = "warn";
				break;
		}
		switch (level) {
			case 0:
			case "off":
				Console.#level = 0;
				break;
			case 1:
			case "error":
				Console.#level = 1;
				break;
			case 2:
			case "warn":
			case "warning":
			default:
				Console.#level = 2;
				break;
			case 3:
			case "info":
				Console.#level = 3;
				break;
			case 4:
			case "debug":
				Console.#level = 4;
				break;
			case 5:
			case "all":
				Console.#level = 5;
				break;
		}
	}

	/**
	 * 输出通用日志。
	 * Print generic logs.
	 *
	 * 说明:
	 * Notes:
	 * - 多行字符串参数会按换行拆分为多个独立日志项。
	 * - Multi-line string arguments are split into multiple log entries by line breaks.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static log = (...msg) => {
		if (Console.#level === 0) return;
		msg = msg.flatMap(log => {
			switch (typeof log) {
				case "object":
					return [JSON.stringify(log)];
				case "bigint":
				case "number":
				case "boolean":
					return [log.toString()];
				case "string":
					return log.split(/\r?\n/u);
				case "undefined":
				default:
					return [log];
			}
		});
		Console.#groups.forEach(group => {
			msg = msg.map(log => `  ${log}`);
			msg.unshift(`▼ ${group}:`);
		});
		msg = ["", ...msg];
		console.log(msg.join("\n"));
	};

	/**
	 * 开始计时。
	 * Start timer.
	 *
	 * @param {string} [label="default"] 计时器名称 / Timer label.
	 * @returns {Map<string, number>}
	 */
	static time = (label = "default") => Console.#times.set(label, Date.now());

	/**
	 * 结束计时并移除计时器。
	 * End timer and remove it.
	 *
	 * @param {string} [label="default"] 计时器名称 / Timer label.
	 * @returns {boolean}
	 */
	static timeEnd = (label = "default") => Console.#times.delete(label);

	/**
	 * 输出当前计时器耗时。
	 * Print elapsed time for a timer.
	 *
	 * @param {string} [label="default"] 计时器名称 / Timer label.
	 * @returns {void}
	 */
	static timeLog = (label = "default") => {
		const time = Console.#times.get(label);
		if (time) Console.log(`${label}: ${Date.now() - time}ms`);
		else Console.warn(`Timer "${label}" doesn’t exist`);
	};

	/**
	 * 输出警告日志。
	 * Print warning logs.
	 *
	 * @param {...any} msg 日志内容 / Log messages.
	 * @returns {void}
	 */
	static warn(...msg) {
		if (Console.#level < 2) return;
		msg = msg.map(m => `⚠️ ${m}`);
		Console.log(...msg);
	}
}

/* https://www.lodashjs.com */
/**
 * 轻量 Lodash 工具集。
 * Lightweight Lodash-like utilities.
 *
 * 说明:
 * Notes:
 * - 这是 Lodash 的“部分方法”简化实现，不等价于完整 Lodash
 * - This is a simplified subset, not a full Lodash implementation
 * - 各方法语义可参考 Lodash 官方文档
 * - Method semantics can be referenced from official Lodash docs
 * - 导入时建议使用 `Lodash as _`，遵循 lodash 官方示例惯例
 * - Use `Lodash as _` when importing, following official lodash example convention
 *
 * 参考:
 * Reference:
 * - https://www.lodashjs.com
 * - https://lodash.com
 */
class Lodash {
	/**
	 * HTML 特殊字符转义。
	 * Escape HTML special characters.
	 *
	 * @param {string} string 输入文本 / Input text.
	 * @returns {string}
	 * @see {@link https://lodash.com/docs/#escape lodash.escape}
	 * @see {@link https://www.lodashjs.com/docs/lodash.escape lodash.escape (中文)}
	 */
	static escape(string) {
		const map = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			'"': "&quot;",
			"'": "&#39;",
		};
		return string.replace(/[&<>"']/g, m => map[m]);
	}

	/**
	 * 按路径读取对象值。
	 * Get object value by path.
	 *
	 * @param {object} [object={}] 目标对象 / Target object.
	 * @param {string|string[]} [path=""] 路径 / Path.
	 * @param {*} [defaultValue=undefined] 默认值 / Default value.
	 * @returns {*}
	 * @see {@link https://lodash.com/docs/#get lodash.get}
	 * @see {@link https://www.lodashjs.com/docs/lodash.get lodash.get (中文)}
	 */
	static get(object = {}, path = "", defaultValue = undefined) {
		// translate array case to dot case, then split with .
		// a[0].b -> a.0.b -> ['a', '0', 'b']
		if (!Array.isArray(path)) path = Lodash.toPath(path);

		const result = path.reduce((previousValue, currentValue) => {
			return Object(previousValue)[currentValue]; // null undefined get attribute will throwError, Object() can return a object
		}, object);
		return result === undefined ? defaultValue : result;
	}

	/**
	 * 递归合并源对象的自身可枚举属性到目标对象
	 * Recursively merge source enumerable properties into target object.
	 * @description 简化版 lodash.merge，用于合并配置对象
	 * @description A simplified lodash.merge for config merging.
	 *
	 * 适用情况:
	 * - 合并嵌套的配置/设置对象
	 * - 需要深度合并而非浅层覆盖的场景
	 * - 多个源对象依次合并到目标对象
	 *
	 * 限制:
	 * - 仅处理普通对象 (Plain Object)，不处理 Date/RegExp 等特殊对象
	 * - Map/Set 仅支持同类型合并，不递归内部值
	 * - 数组会被直接覆盖，不会合并数组元素，包括空数组
	 * - Arrays directly replace the target without merging elements, including empty arrays
	 * - 不处理循环引用，可能导致栈溢出
	 * - 不复制 Symbol 属性和不可枚举属性
	 * - 不保留原型链，仅处理自身属性
	 * - 会修改原始目标对象 (mutates target)
	 *
	 * @param {object} object - 目标对象
	 * @param {object} object - Target object.
	 * @param {...object} sources - 源对象(可多个)
	 * @param {...object} sources - Source objects.
	 * @returns {object} 返回合并后的目标对象
	 * @returns {object} Merged target object.
	 * @see {@link https://lodash.com/docs/#merge lodash.merge}
	 * @see {@link https://www.lodashjs.com/docs/lodash.merge lodash.merge (中文)}
	 * @example
	 * const target = { a: { b: 1 }, c: 2 };
	 * const source = { a: { d: 3 }, e: 4 };
	 * Lodash.merge(target, source);
	 * // => { a: { b: 1, d: 3 }, c: 2, e: 4 }
	 */
	static merge(object, ...sources) {
		if (object === null || object === undefined) return object;

		for (const source of sources) {
			if (source === null || source === undefined) continue;

			for (const key of Object.keys(source)) {
				const sourceValue = source[key];
				const targetValue = object[key];

				switch (true) {
					case Lodash.#isPlainObject(sourceValue) && Lodash.#isPlainObject(targetValue):
						// 递归合并对象
						object[key] = Lodash.merge(targetValue, sourceValue);
						break;
					case sourceValue instanceof Map && targetValue instanceof Map:
						// 合并 Map（空 Map 跳过）
						if (sourceValue.size > 0) {
							for (const [k, v] of sourceValue) {
								targetValue.set(k, v);
							}
						}
						break;
					case sourceValue instanceof Set && targetValue instanceof Set:
						// 合并 Set（空 Set 跳过）
						if (sourceValue.size > 0) {
							for (const v of sourceValue) {
								targetValue.add(v);
							}
						}
						break;
					case (sourceValue instanceof Map && sourceValue.size === 0 && targetValue !== undefined):
					case (sourceValue instanceof Set && sourceValue.size === 0 && targetValue !== undefined):
						// 空 Map/Set 不覆盖已有值
						break;
					case sourceValue !== undefined:
						object[key] = sourceValue;
						break;
				}
			}
		}

		return object;
	}

	/**
	 * 判断值是否为普通对象 (Plain Object)
	 * Check whether a value is a plain object.
	 * @param {*} value - 要检查的值
	 * @param {*} value - Value to check.
	 * @returns {boolean} 如果是普通对象返回 true
	 * @returns {boolean} Returns true when value is a plain object.
	 * @see {@link https://lodash.com/docs/#isPlainObject lodash.isPlainObject}
	 * @see {@link https://www.lodashjs.com/docs/lodash.isPlainObject lodash.isPlainObject (中文)}
	 */
	static #isPlainObject(value) {
		if (value === null || typeof value !== "object") return false;
		const proto = Object.getPrototypeOf(value);
		return proto === null || proto === Object.prototype;
	}

	/**
	 * 删除对象指定路径并返回对象。
	 * Omit paths from object and return the same object.
	 *
	 * @param {object} [object={}] 目标对象 / Target object.
	 * @param {string|string[]} [paths=[]] 要删除的路径 / Paths to remove.
	 * @returns {object}
	 * @see {@link https://lodash.com/docs/#omit lodash.omit}
	 * @see {@link https://www.lodashjs.com/docs/lodash.omit lodash.omit (中文)}
	 */
	static omit(object = {}, paths = []) {
		if (!Array.isArray(paths)) paths = [paths.toString()];
		paths.forEach(path => Lodash.unset(object, path));
		return object;
	}

	/**
	 * 仅保留对象指定键（第一层）。
	 * Pick selected keys from object (top level only).
	 *
	 * @param {object} [object={}] 目标对象 / Target object.
	 * @param {string|string[]} [paths=[]] 需要保留的键 / Keys to keep.
	 * @returns {object}
	 * @see {@link https://lodash.com/docs/#pick lodash.pick}
	 * @see {@link https://www.lodashjs.com/docs/lodash.pick lodash.pick (中文)}
	 */
	static pick(object = {}, paths = []) {
		if (!Array.isArray(paths)) paths = [paths.toString()];
		const filteredEntries = Object.entries(object).filter(([key, value]) => paths.includes(key));
		return Object.fromEntries(filteredEntries);
	}

	/**
	 * 按路径写入对象值。
	 * Set object value by path.
	 *
	 * @param {object} object 目标对象 / Target object.
	 * @param {string|string[]} path 路径 / Path.
	 * @param {*} value 写入值 / Value.
	 * @returns {object}
	 * @see {@link https://lodash.com/docs/#set lodash.set}
	 * @see {@link https://www.lodashjs.com/docs/lodash.set lodash.set (中文)}
	 */
	static set(object, path, value) {
		if (!Array.isArray(path)) path = Lodash.toPath(path);
		path.slice(0, -1).reduce((previousValue, currentValue, currentIndex) => (Object(previousValue[currentValue]) === previousValue[currentValue] ? previousValue[currentValue] : (previousValue[currentValue] = /^\d+$/.test(path[currentIndex + 1]) ? [] : {})), object)[path[path.length - 1]] = value;
		return object;
	}

	/**
	 * 将点路径或数组下标路径转换为数组。
	 * Convert dot/array-index path string into path segments.
	 *
	 * @param {string} value 路径字符串 / Path string.
	 * @returns {string[]}
	 * @see {@link https://lodash.com/docs/#toPath lodash.toPath}
	 * @see {@link https://www.lodashjs.com/docs/lodash.toPath lodash.toPath (中文)}
	 */
	static toPath(value) {
		return value
			.replace(/\[(\d+)\]/g, ".$1")
			.split(".")
			.filter(Boolean);
	}

	/**
	 * HTML 实体反转义。
	 * Unescape HTML entities.
	 *
	 * @param {string} string 输入文本 / Input text.
	 * @returns {string}
	 * @see {@link https://lodash.com/docs/#unescape lodash.unescape}
	 * @see {@link https://www.lodashjs.com/docs/lodash.unescape lodash.unescape (中文)}
	 */
	static unescape(string) {
		const map = {
			"&amp;": "&",
			"&lt;": "<",
			"&gt;": ">",
			"&quot;": '"',
			"&#39;": "'",
		};
		return string.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, m => map[m]);
	}

	/**
	 * 按路径读取当前值，并将更新函数的返回值写回同一路径。
	 * Read the current value by path and set the updater's returned value back to the same path.
	 *
	 * 直接修改并返回原对象；更新函数同步调用一次，当前值不存在时接收 undefined。
	 * Mutates and returns the original object; the updater is called synchronously once and receives undefined for missing values.
	 * `set("items.0", value)` 会覆盖首项；数组是否插入元素取决于更新函数返回的数组内容。
	 * `set("items.0", value)` replaces the first item; array insertion depends on the array returned by the updater.
	 *
	 * @param {object} object 目标对象 / Target object.
	 * @param {string|string[]} path 路径 / Path.
	 * @param {function(*): *} updater 接收当前值并返回新值的函数 / Function receiving the current value and returning the new value.
	 * @returns {object}
	 * @see {@link https://lodash.com/docs/#update lodash.update}
	 * @see {@link https://www.lodashjs.com/docs/lodash.update lodash.update (中文)}
	 * @example
	 * const shelf = { items: [{ id: "old" }] };
	 * Lodash.update(shelf, "items", items => [{ id: "new" }, ...(items ?? [])]);
	 */
	static update(object, path, updater) {
		return Lodash.set(object, path, updater(Lodash.get(object, path)));
	}

	/**
	 * 删除对象路径对应的值。
	 * Remove value by object path.
	 *
	 * @param {object} [object={}] 目标对象 / Target object.
	 * @param {string|string[]} [path=""] 路径 / Path.
	 * @returns {boolean}
	 * @see {@link https://lodash.com/docs/#unset lodash.unset}
	 * @see {@link https://www.lodashjs.com/docs/lodash.unset lodash.unset (中文)}
	 */
	static unset(object = {}, path = "") {
		if (!Array.isArray(path)) path = Lodash.toPath(path);
		const result = path.reduce((previousValue, currentValue, currentIndex) => {
			if (currentIndex === path.length - 1) {
				delete previousValue[currentValue];
				return true;
			}
			return Object(previousValue)[currentValue];
		}, object);
		return result;
	}
}

/* https://github.com/ljharb/qs */
/**
 * 轻量 `qs` 查询字符串工具。
 * Lightweight `qs` query-string utilities.
 *
 * 说明:
 * Notes:
 * - 参考 `qs` 的 `parse` / `stringify` 接口设计
 * - Modeled after the `qs` `parse` / `stringify` API
 * - `parse` 保持当前项目原有 `$argument` 字符串解析语义
 * - `parse` preserves the existing `$argument` string parsing semantics
 * - `stringify` 基于项目内 `Lodash` 路径能力展开对象
 * - `stringify` expands objects via the in-project `Lodash` path helpers
 *
 * 参考:
 * Reference:
 * - https://github.com/ljharb/qs
 * - https://www.npmjs.com/package/qs
 */
class qs {
	/**
	 * 将查询字符串解析为对象。
	 * Parse a query string into an object.
	 *
	 * @param {string | Record<string, unknown> | null | undefined} [query=""] 查询字符串或对象 / Query string or object.
	 * @returns {Record<string, unknown>}
	 */
	static parse(query) {
		let result = {};
		switch (typeof query) {
			case "string": {
				const source = query.replace(/^\?/, "");
				if (!source) break;
				const obj = Object.fromEntries(
					source
						.split("&")
						.filter(Boolean)
						.map(item => {
							const [rawKey = "", rawValue = ""] = item.split("=", 2);
							const key = qs.#decode(rawKey).replace(/\[([^\[\]]+)\]/g, ".$1");
							return [key, qs.#decode(rawValue).replace(/\"/g, "")];
						}),
				);
				Object.keys(obj).forEach(key => Lodash.set(result, key, obj[key]));
				break;
			}
			case "object": {
				switch (query) {
					case null:
						break;
					default: {
						const obj = {};
						Object.keys(query).forEach(key => Lodash.set(obj, key, query[key]));
						result = obj;
						break;
					}
				}
				break;
			}
			case "undefined":
				result = {};
				break;
		}
		return result;
	}

	/**
	 * 将对象序列化为查询字符串。
	 * Serialize an object into a query string.
	 *
	 * @param {Record<string, unknown>} [object={}] 输入对象 / Input object.
	 * @returns {string}
	 */
	static stringify(object = {}) {
		if (!object || typeof object !== "object") return "";

		const entries = [];
		Object.keys(object).forEach(key => qs.#collect(object, key, entries));

		if (entries.length === 0) return "";
		return entries
			.map(([key, value]) => `${qs.#encode(qs.#formatPath(key))}=${qs.#encode(value)}`)
			.join("&");
	}

	/**
	 * 收集待序列化的键值对。
	 * Collect key-value pairs for stringification.
	 *
	 * @param {Record<string, unknown>} object 输入对象 / Input object.
	 * @param {string} path 当前路径 / Current path.
	 * @param {[string, string][]} entries 输出数组 / Output entries.
	 * @returns {void}
	 */
	static #collect(object, path, entries) {
		const value = Lodash.get(object, path);
		if (value === undefined) return;
		if (value === null) {
			entries.push([path, ""]);
			return;
		}
		if (Array.isArray(value)) {
			value.forEach((item, index) => {
				if (item === undefined) return;
				qs.#collect(object, `${path}[${index}]`, entries);
			});
			return;
		}
		if (qs.#isPlainObject(value)) {
			Object.keys(value).forEach(key => qs.#collect(object, `${path}.${key}`, entries));
			return;
		}
		entries.push([path, String(value)]);
	}

	/**
	 * 使用 `Lodash.toPath` 规范化输出路径。
	 * Normalize output path via `Lodash.toPath`.
	 *
	 * @param {string} path 原始路径 / Raw path.
	 * @returns {string}
	 */
	static #formatPath(path) {
		const [head, ...tail] = Lodash.toPath(path);
		return tail.reduce((result, segment) => (/^\d+$/.test(segment) ? `${result}[${segment}]` : `${result}.${segment}`), head);
	}

	/**
	 * 判断值是否为普通对象。
	 * Check whether a value is a plain object.
	 *
	 * @param {unknown} value 输入值 / Input value.
	 * @returns {boolean}
	 */
	static #isPlainObject(value) {
		if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
		const proto = Object.getPrototypeOf(value);
		return proto === null || proto === Object.prototype;
	}

	/**
	 * 编码查询字符串片段。
	 * Encode a query-string fragment.
	 *
	 * @param {string} value 原始值 / Raw value.
	 * @returns {string}
	 */
	static #encode(value) {
		return encodeURIComponent(value);
	}

	/**
	 * 解码查询字符串片段。
	 * Decode a query-string fragment.
	 *
	 * @param {string} value 编码值 / Encoded value.
	 * @returns {string}
	 */
	static #decode(value) {
		return decodeURIComponent(value.replace(/\+/g, " "));
	}
}

/**
 * 统一 `$argument` 输入格式并展开深路径。
 * Normalize `$argument` input format and expand deep paths.
 *
 * 平台差异:
 * Platform differences:
 * - Surge / Stash / Egern 常见为字符串参数: `a=1&b=2`
 * - Surge / Stash / Egern usually pass string args: `a=1&b=2`
 * - Loon 支持字符串和对象两种形态
 * - Loon supports both string and object forms
 * - Quantumult X / Shadowrocket 一般不提供 `$argument`
 * - Quantumult X / Shadowrocket usually do not expose `$argument`
 *
 * 执行时机:
 * Execution timing:
 * - 该模块为即时执行模块，`import` 时立即处理全局 `$argument`
 * - This module executes immediately and mutates global `$argument` on import
 *
 * 归一化规则补充:
 * Normalization details:
 * - 使用 `globalThis.$argument` 读写，避免运行环境下未声明变量引用问题
 * - Read/write via `globalThis.$argument` to avoid undeclared variable access
 * - 当 `$argument` 为 `null` 或 `undefined` 时，会重置为 `{}`
 * - When `$argument` is `null` or `undefined`, it is normalized to `{}`
 */
(() => {
	Console.debug("☑️ $argument");
	globalThis.$argument = qs.parse(globalThis.$argument);
	if (globalThis.$argument.LogLevel) Console.logLevel = globalThis.$argument.LogLevel;
	Console.debug("✅ $argument", `$argument: ${JSON.stringify(globalThis.$argument)}`);
})();

/**
 * HTTP 状态码文本映射表。
 * HTTP status code to status text map.
 *
 * 主要用途:
 * Primary usage:
 * - 为 Quantumult X 的 `$done` 状态行拼接提供状态文本
 * - Provide status text for Quantumult X `$done` status-line composition
 * - QX 在部分场景要求 `status` 为完整状态行（如 `HTTP/1.1 200 OK`）
 * - QX may require full status line (e.g. `HTTP/1.1 200 OK`) in some cases
 *
 * 参考:
 * Reference:
 * - https://github.com/crossutility/Quantumult-X/raw/refs/heads/master/sample-rewrite-response-header.js
 *
 * @type {Record<number, string>}
 */
const StatusTexts = {
	100: "Continue",
	101: "Switching Protocols",
	102: "Processing",
	103: "Early Hints",
	200: "OK",
	201: "Created",
	202: "Accepted",
	203: "Non-Authoritative Information",
	204: "No Content",
	205: "Reset Content",
	206: "Partial Content",
	207: "Multi-Status",
	208: "Already Reported",
	226: "IM Used",
	300: "Multiple Choices",
	301: "Moved Permanently",
	302: "Found",
	304: "Not Modified",
	307: "Temporary Redirect",
	308: "Permanent Redirect",
	400: "Bad Request",
	401: "Unauthorized",
	402: "Payment Required",
	403: "Forbidden",
	404: "Not Found",
	405: "Method Not Allowed",
	406: "Not Acceptable",
	407: "Proxy Authentication Required",
	408: "Request Timeout",
	409: "Conflict",
	410: "Gone",
	411: "Length Required",
	412: "Precondition Failed",
	413: "Content Too Large",
	414: "URI Too Long",
	415: "Unsupported Media Type",
	416: "Range Not Satisfiable",
	417: "Expectation Failed",
	418: "I'm a teapot",
	421: "Misdirected Request",
	422: "Unprocessable Entity",
	423: "Locked",
	424: "Failed Dependency",
	425: "Too Early",
	426: "Upgrade Required",
	428: "Precondition Required",
	429: "Too Many Requests",
	431: "Request Header Fields Too Large",
	451: "Unavailable For Legal Reasons",
	500: "Internal Server Error",
	501: "Not Implemented",
	502: "Bad Gateway",
	503: "Service Unavailable",
	504: "Gateway Timeout",
	505: "HTTP Version Not Supported",
	506: "Variant Also Negotiates",
	507: "Insufficient Storage",
	508: "Loop Detected",
	510: "Not Extended",
	511: "Network Authentication Required",
};

/**
 * `done` 的统一入参结构。
 * Unified `done` input payload.
 *
 * @typedef {object} DonePayload
 * @property {number|string} [status] 响应状态码或状态行 / Response status code or status line.
 * @property {string} [url] 响应 URL / Response URL.
 * @property {Record<string, any>} [headers] 响应头 / Response headers.
 * @property {string|ArrayBuffer|ArrayBufferView} [body] 响应体 / Response body.
 * @property {ArrayBuffer} [bodyBytes] 二进制响应体 / Binary response body.
 * @property {string} [policy] 指定策略名 / Preferred policy name.
 */

/**
 * 结束脚本执行并按平台转换参数。
 * Complete script execution with platform-specific parameter mapping.
 *
 * 说明:
 * Notes:
 * - 这是调用入口，平台原生 `$done` 差异在内部处理
 * - This is the call entry and native `$done` differences are handled internally
 * - Worker 不调用 `$done` 或退出进程，仅记录日志
 * - Worker neither calls `$done` nor exits the process; it only logs
 * - Node.js 不调用 `$done`，而是直接退出进程
 * - Node.js does not call `$done`; it exits the process directly
 * - 未识别平台仅记录结束日志，不会强制退出
 * - Unknown runtimes only log completion and do not force an exit
 *
 * @param {DonePayload} [object={}] 统一响应对象 / Unified response object.
 * @returns {void}
 */
function done(object = {}) {
	switch ($app) {
		case "Surge":
			if (object.policy) Lodash.set(object, "headers.X-Surge-Policy", object.policy);
			Console.log("🚩 执行结束!", `🕛 ${new Date().getTime() / 1000 - $script.startTime} 秒`);
			$done(object);
			break;
		case "Loon":
			if (object.policy) object.node = object.policy;
			Console.log("🚩 执行结束!", `🕛 ${(new Date() - $script.startTime) / 1000} 秒`);
			$done(object);
			break;
		case "Stash":
			if (object.policy) Lodash.set(object, "headers.X-Stash-Selected-Proxy", encodeURI(object.policy));
			Console.log("🚩 执行结束!", `🕛 ${(new Date() - $script.startTime) / 1000} 秒`);
			$done(object);
			break;
		case "Egern":
			Console.log("🚩 执行结束!");
			$done(object);
			break;
		case "Shadowrocket":
			Console.log("🚩 执行结束!");
			$done(object);
			break;
		case "Quantumult X":
			if (object.policy) Lodash.set(object, "opts.policy", object.policy);
			object = Lodash.pick(object, ["status", "url", "headers", "body", "bodyBytes"]);
			switch (typeof object.status) {
				case "number":
					object.status = `HTTP/1.1 ${object.status} ${StatusTexts[object.status]}`;
					break;
				case "string":
				case "undefined":
					break;
				default:
					throw new TypeError(`${Function.name}: 参数类型错误, status 必须为数字或字符串`);
			}
			if (object.body instanceof ArrayBuffer) {
				object.bodyBytes = object.body;
				object.body = undefined;
			} else if (ArrayBuffer.isView(object.body)) {
				object.bodyBytes = object.body.buffer.slice(object.body.byteOffset, object.body.byteLength + object.body.byteOffset);
				object.body = undefined;
			} else if (object.body) object.bodyBytes = undefined;
			Console.log("🚩 执行结束!");
			$done(object);
			break;
		case "Worker":
			Console.log("🚩 执行结束!");
			break;
		case "Node.js":
			Console.log("🚩 执行结束!");
			process.exit(1);
			break;
		default:
			Console.log("🚩 执行结束!");
			break;
	}
}

/**
 * 按模板格式化时间字符串。
 * Format date/time into a template string.
 *
 * 支持占位符:
 * Supported tokens:
 * - `YY`, `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss`, `sss`, `S`
 *
 * @param {string} format 格式模板 / Format template.
 * @param {number} [ts] 可选时间戳 / Optional timestamp.
 * @returns {string}
 */
function time(format, ts) {
	const date = ts ? new Date(ts) : new Date();
	const Time = {
		YY: date.getFullYear().toString().substring(3),
		yyyy: date.getFullYear().toString(),
		MM: (date.getMonth() + 1).toString().padStart(2, "0"),
		dd: date.getDate().toString().padStart(2, "0"),
		HH: date.getHours().toString().padStart(2, "0"),
		mm: date.getMinutes().toString().padStart(2, "0"),
		sss: date.getMilliseconds().toString().padStart(3, "0"),
		ss: date.getSeconds().toString().padStart(2, "0"),
		S: `${Math.floor(date.getMonth() / 3) + 1}`,
	};
	for (const [key, value] of Object.entries(Time)) {
		format = format.replace(key, value);
	}
	return format;
}

/**
 * 统一请求参数。
 * Unified request payload.
 *
 * @typedef {object} FetchRequest
 * @property {string} url 请求地址 / Request URL.
 * @property {string} [method] 请求方法 / HTTP method.
 * @property {Record<string, any>} [headers] 请求头 / Request headers.
 * @property {string|ArrayBuffer|ArrayBufferView|object} [body] 请求体 / Request body.
 * @property {ArrayBuffer} [bodyBytes] 二进制请求体 / Binary request body.
 * @property {number|string} [timeout] 超时（秒或毫秒）/ Timeout (seconds or milliseconds).
 * @property {string} [policy] 指定策略 / Preferred policy.
 * @property {boolean} [redirection] 是否跟随重定向 / Whether to follow redirects.
 * @property {boolean} ["auto-redirect"] 平台重定向字段 / Platform redirect flag.
 * @property {boolean|number|string} ["auto-cookie"] Worker / Node.js Cookie 开关 / Worker / Node.js Cookie toggle.
 * @property {Record<string, any>} [opts] 平台扩展字段 / Platform extension fields.
 */

/**
 * 统一响应结构。
 * Unified response payload.
 *
 * @typedef {object} FetchResponse
 * @property {boolean} ok 请求是否成功 / Whether request is successful.
 * @property {number} status 状态码 / HTTP status code.
 * @property {number} [statusCode] 状态码别名 / Status code alias.
 * @property {string} [statusText] 状态文本 / HTTP status text.
 * @property {Record<string, any>} [headers] 响应头 / Response headers.
 * @property {string|ArrayBuffer} [body] 响应体 / Response body.
 * @property {ArrayBuffer} [bodyBytes] 二进制响应体 / Binary response body.
 */

/**
 * 跨平台 `fetch` 适配层。
 * Cross-platform `fetch` adapter.
 *
 * 设计目标:
 * Design goal:
 * - 仿照 Web API `fetch`（`Window.fetch`）接口设计
 * - Modeled after Web API `fetch` (`Window.fetch`)
 * - 统一 VPN App、Worker 与 Node.js 环境中的请求调用
 * - Unify request calls across VPN apps, Worker, and Node.js
 *
 * 功能:
 * Features:
 * - 统一 Quantumult X / Loon / Surge / Stash / Egern / Shadowrocket / Worker / Node.js 请求接口
 * - Normalize request APIs across Quantumult X / Loon / Surge / Stash / Egern / Shadowrocket / Worker / Node.js
 * - 统一返回体字段（`ok/status/statusText/body/bodyBytes`）
 * - Normalize response fields (`ok/status/statusText/body/bodyBytes`)
 *
 * 与 Web `fetch` 的已知差异:
 * Known differences from Web `fetch`:
 * - 支持 `policy`、`auto-redirect` 等平台扩展字段
 * - Supports platform extension fields like `policy` and `auto-redirect`
 * - Worker / Node.js 共享基于 `fetch` 的请求分支
 * - Worker / Node.js share the `fetch`-based request branch
 * - Node.js ESM 的 `auto-cookie` 由 `fetch.node.mjs` 处理，本文件只使用宿主 `fetch`
 * - Node.js ESM `auto-cookie` is handled by `fetch.node.mjs`; this module only uses the host `fetch`
 * - 非浏览器平台通过 `$httpClient/$task` 实现，不是原生 Fetch 实现
 * - Non-browser platforms use `$httpClient/$task` instead of native Fetch engine
 * - 返回结构包含 `statusCode/bodyBytes` 等兼容字段
 * - Response includes compatibility fields like `statusCode/bodyBytes`
 *
 * @link https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch
 * @link https://developer.mozilla.org/zh-CN/docs/Web/API/Window/fetch
 * @async
 * @param {FetchRequest|string} resource 请求对象或 URL / Request object or URL string.
 * @param {Partial<FetchRequest>} [options={}] 追加参数 / Extra options.
 * @returns {Promise<FetchResponse>}
 */
async function fetch(resource, options = {}) {
	// 初始化参数。
	// Initialize request input.
	switch (typeof resource) {
		case "object":
			resource = { ...options, ...resource };
			break;
		case "string":
			resource = { ...options, url: resource };
			break;
		case "undefined":
		default:
			throw new TypeError(`${Function.name}: 参数类型错误, resource 必须为对象或字符串`);
	}
	// 自动判断请求方法。
	// Infer the HTTP method automatically.
	if (!resource.method) {
		resource.method = "GET";
		if (resource.body ?? resource.bodyBytes) resource.method = "POST";
	}
	// 移除需要由底层实现自动生成的请求头。
	// Remove headers that should be generated by the underlying runtime.
	delete resource.headers?.Host;
	delete resource.headers?.[":authority"];
	delete resource.headers?.["Content-Length"];
	delete resource.headers?.["content-length"];
	// 统一请求方法为小写，方便后续索引平台 API。
	// Normalize the method to lowercase for platform API lookups.
	const method = resource.method.toLocaleLowerCase();
	// 默认请求超时时间为 5 秒。
	// Default request timeout to 5 seconds.
	if (!resource.timeout) resource.timeout = 5;
	if (resource.timeout) {
		resource.timeout = Number.parseInt(resource.timeout, 10);
		// 统一先转换为秒，大于 500 视为毫秒输入。
		// Convert to seconds first and treat values above 500 as milliseconds.
		if (resource.timeout > 500) resource.timeout = Math.round(resource.timeout / 1000);
	}
	if (resource.timeout) {
		switch ($app) {
			case "Loon":
			case "Quantumult X":
			case "Worker":
			case "Node.js":
				// 这些平台要求毫秒，因此把秒重新换算为毫秒。
				// These platforms expect milliseconds, so convert seconds back to milliseconds.
				resource.timeout = resource.timeout * 1000;
				break;
		}
	}
	// 根据当前平台选择请求实现。
	// Select the request engine for the current platform.
	switch ($app) {
		case "Loon":
		case "Surge":
		case "Stash":
		case "Egern":
		case "Shadowrocket":
			// 转换通用请求参数到 `$httpClient` 语义。
			// Map shared request fields to `$httpClient` semantics.
			if (resource.policy) {
				switch ($app) {
					case "Loon":
						resource.node = resource.policy;
						break;
					case "Stash":
						Lodash.set(resource, "headers.X-Stash-Selected-Proxy", encodeURI(resource.policy));
						break;
					case "Shadowrocket":
						Lodash.set(resource, "headers.X-Surge-Proxy", resource.policy);
						break;
				}
			}
			if (typeof resource.redirection === "boolean") resource["auto-redirect"] = resource.redirection;
			// 优先把 `bodyBytes` 映射回 `$httpClient` 能接受的 `body`。
			// Prefer mapping `bodyBytes` back to the `body` field expected by `$httpClient`.
			if (resource.bodyBytes && !resource.body) {
				resource.body = resource.bodyBytes;
				resource.bodyBytes = undefined;
			}
			// 根据 `Accept` 推断是否需要二进制响应体。
			// Infer whether the response should be treated as binary from `Accept`.
			switch ((resource.headers?.Accept || resource.headers?.accept)?.split(";")?.[0]) {
				case "application/protobuf":
				case "application/x-protobuf":
				case "application/vnd.google.protobuf":
				case "application/vnd.apple.flatbuffer":
				case "application/grpc":
				case "application/grpc-web":
				case "application/grpc+proto":
				case "application/octet-stream":
					resource["binary-mode"] = true;
					break;
			}
			// 发送 `$httpClient` 请求并归一化返回结构。
			// Send the `$httpClient` request and normalize the response payload.
			return new Promise((resolve, reject) => {
				globalThis.$httpClient[method](resource, (error, response, body) => {
					if (error) reject(error);
					else {
						response.ok = /^2\d\d$/.test(response.status);
						response.statusCode = response.status;
						response.statusText = StatusTexts[response.status];
						if (body) {
							response.body = body;
							if (resource["binary-mode"] == true) response.bodyBytes = body;
						}
						resolve(response);
					}
				});
			});
		case "Quantumult X":
			// 转换 Quantumult X 专有请求参数。
			// Map request fields to Quantumult X specific options.
			if (resource.policy) Lodash.set(resource, "opts.policy", resource.policy);
			if (typeof resource["auto-redirect"] === "boolean") Lodash.set(resource, "opts.redirection", resource["auto-redirect"]);
			// Quantumult X 使用 `bodyBytes` 传输二进制请求体。
			// Quantumult X uses `bodyBytes` for binary request payloads.
			if (resource.body instanceof ArrayBuffer) {
				resource.bodyBytes = resource.body;
				resource.body = undefined;
			} else if (ArrayBuffer.isView(resource.body)) {
				resource.bodyBytes = resource.body.buffer.slice(resource.body.byteOffset, resource.body.byteLength + resource.body.byteOffset);
				resource.body = undefined;
			} else if (resource.body) resource.bodyBytes = undefined;
			// 发送请求，并用 `Promise.race` 提供统一超时保护。
			// Send the request and enforce timeout with `Promise.race`.
			return Promise.race([
				globalThis.$task.fetch(resource).then(
					response => {
						response.ok = /^2\d\d$/.test(response.statusCode);
						response.status = response.statusCode;
						response.statusText = StatusTexts[response.status];
						switch ((response.headers?.["Content-Type"] ?? response.headers?.["content-type"])?.split(";")?.[0]) {
							case "application/protobuf":
							case "application/x-protobuf":
							case "application/vnd.google.protobuf":
							case "application/vnd.apple.flatbuffer":
							case "application/grpc":
							case "application/grpc-web":
							case "application/grpc+proto":
							case "application/octet-stream":
								response.body = response.bodyBytes;
								break;
						}
						response.bodyBytes = undefined;
						return response;
					},
					reason => Promise.reject(reason.error),
				),
				new Promise((resolve, reject) => {
					setTimeout(() => {
						reject(new Error(`${Function.name}: 请求超时, 请检查网络后重试`));
					}, resource.timeout);
				}),
			]);
		case "Worker":
		case "Node.js":
		default: {
			let request;
			let timeout;
			let shouldWrapError = false;
			switch ($app) {
				case "Worker":
				case "Node.js":
					switch (typeof globalThis.fetch) {
						case "function":
							break;
						default:
							throw new Error(`${Function.name}: 当前运行环境不支持 Fetch API`);
					}
					// 将通用字段映射到 Worker / Node.js Fetch 语义。
					// Map shared fields to Worker / Node.js Fetch semantics.
					resource.redirect = resource.redirection ? "follow" : "manual";
					request = resource;
					timeout = resource.timeout;
					shouldWrapError = true;
					break;
				default: {
					// 未识别宿主也可使用完整标准 Fetch API；不将能力推断为宿主类型。
					// An unrecognized host may still use the complete standard Fetch API; capability does not imply a host type.
					if (typeof globalThis.fetch !== "function" || typeof globalThis.Headers !== "function" || typeof globalThis.Request !== "function" || typeof globalThis.Response !== "function") {
						throw new Error(`${Function.name}: 当前运行环境不支持 Fetch API`);
					}
					const { url, bodyBytes, redirection, timeout: _timeout, policy: _policy, "auto-redirect": _autoRedirect, "auto-cookie": _autoCookie, opts: _opts, ...fetchOptions } = resource;
					if (bodyBytes !== undefined && fetchOptions.body === undefined) fetchOptions.body = bodyBytes;
					fetchOptions.redirect = redirection ? "follow" : "manual";
					request = { url, ...fetchOptions };
					timeout = resource.timeout * 1000;
					break;
				}
			}
			const { url, ...options } = request;
			// 发起请求并归一化响应头、文本与二进制响应体。
			// Send the request and normalize headers, text, and binary response data.
			const responsePromise = globalThis.fetch(url, options).then(async response => {
				const bodyBytes = await response.arrayBuffer();
				let headers;
				try {
					headers = response.headers.raw();
				} catch {
					headers = Array.from(response.headers.entries()).reduce((acc, [key, value]) => {
						acc[key] = acc[key] ? [...acc[key], value] : [value];
						return acc;
					}, {});
				}
				return {
					ok: response.ok ?? /^2\d\d$/.test(response.status),
					status: response.status,
					statusCode: response.status,
					statusText: response.statusText,
					body: new TextDecoder("utf-8").decode(bodyBytes),
					bodyBytes: bodyBytes,
					headers: Object.fromEntries(Object.entries(headers).map(([key, value]) => [key, key.toLowerCase() !== "set-cookie" ? value.toString() : value])),
				};
			});
			return Promise.race([
				shouldWrapError ? responsePromise.catch(error => Promise.reject(error.message)) : responsePromise,
				new Promise((_resolve, reject) => {
					setTimeout(() => {
						reject(new Error(`${Function.name}: 请求超时, 请检查网络后重试`));
					}, timeout);
				}),
			]);
		}
	}
}

/**
 * 跨平台持久化存储适配器。
 * Cross-platform persistent storage adapter.
 *
 * 设计目标:
 * Design goal:
 * - 仿照 Web Storage (`Storage`) 接口设计
 * - Modeled after Web Storage (`Storage`) interface
 * - 统一 VPN App 脚本环境中的持久化读写接口
 * - Unify persistence APIs across VPN app script environments
 *
 * 支持后端:
 * Supported backends:
 * - Surge/Loon/Stash/Egern/Shadowrocket: `$persistentStore`
 * - Quantumult X: `$prefs`
 * - Worker: 内存缓存（非持久化）
 * - Worker: in-memory cache (non-persistent)
 * - Node.js: 由 Node.js ESM 入口注入持久化后端
 * - Node.js: persistent backend injected by the Node.js ESM entry
 *
 * 支持路径键:
 * Supports path key:
 * - `@root.path.to.value`
 *
 * 与 Web Storage 的已知差异:
 * Known differences from Web Storage:
 * - 支持 `@key.path` 深路径读写（Web Storage 原生不支持）
 * - Supports `@key.path` deep-path access (not native in Web Storage)
 * - `removeItem/clear` 并非所有平台都可用
 * - `removeItem/clear` are not available on every platform
 * - 读取时会尝试 `JSON.parse`，写入对象会 `JSON.stringify`
 * - Reads try `JSON.parse`, writes stringify objects
 *
 * @link https://developer.mozilla.org/en-US/docs/Web/API/Storage
 * @link https://developer.mozilla.org/zh-CN/docs/Web/API/Storage
 */
class Storage {
	/**
	 * Worker / Node.js 环境下的内存数据缓存。
	 * In-memory data cache for Worker / Node.js runtime.
	 *
	 * @type {Record<string, any>|null}
	 */
	static data = null;

	/**
	 * Node.js 持久化文件名。
	 * Data file name used in Node.js.
	 *
	 * @type {string}
	 */
	static dataFile = "box.dat";

	/**
	 * Node.js ESM 入口注入的存储后端。
	 * Storage backend injected by the Node.js ESM entry.
	 *
	 * @type {{load: (dataFile: string) => Record<string, any>, write: (dataFile: string, data: Record<string, any>) => void}|null}
	 */
	static nodeBackend = null;

	/**
	 * `@key.path` 解析正则。
	 * Regex for `@key.path` parsing.
	 *
	 * @type {RegExp}
	 */
	static #nameRegex = /^@(?<key>[^.]+)(?:\.(?<path>.*))?$/;

	/**
	 * 读取存储值。
	 * Read value from persistent storage.
	 *
	 * @param {string} keyName 键名或路径键 / Key or path key.
	 * @param {*} [defaultValue=null] 默认值 / Default value when key is missing.
	 * @returns {*}
	 */
	static getItem(keyName, defaultValue = null) {
		let keyValue = defaultValue;
		// 如果以 @
		switch (keyName.startsWith("@")) {
			case true: {
				const { key, path } = keyName.match(Storage.#nameRegex)?.groups;
				keyName = key;
				let value = Storage.getItem(keyName, {});
				if (typeof value !== "object") value = {};
				keyValue = Lodash.get(value, path);
				try {
					keyValue = JSON.parse(keyValue);
				} catch {}
				break;
			}
			default:
				switch ($app) {
					case "Surge":
					case "Loon":
					case "Stash":
					case "Egern":
					case "Shadowrocket":
						keyValue = $persistentStore.read(keyName);
						break;
					case "Quantumult X":
						keyValue = $prefs.valueForKey(keyName);
						break;
					case "Worker":
						Storage.data = Storage.data ?? {};
						keyValue = Storage.data[keyName];
						break;
					case "Node.js":
						Storage.data = Storage.nodeBackend.load(Storage.dataFile);
						keyValue = Storage.data?.[keyName];
						break;
					default:
						keyValue = Storage.data?.[keyName] || null;
						break;
				}
				try {
					keyValue = JSON.parse(keyValue);
				} catch {
					// do nothing
				}
				break;
		}
		return keyValue ?? defaultValue;
	}

	/**
	 * 写入存储值。
	 * Write value into persistent storage.
	 *
	 * @param {string} keyName 键名或路径键 / Key or path key.
	 * @param {*} keyValue 写入值 / Value to store.
	 * @returns {boolean}
	 */
	static setItem(keyName = new String(), keyValue = new String()) {
		let result = false;
		switch (typeof keyValue) {
			case "object":
				keyValue = JSON.stringify(keyValue);
				break;
			default:
				keyValue = String(keyValue);
				break;
		}
		switch (keyName.startsWith("@")) {
			case true: {
				const { key, path } = keyName.match(Storage.#nameRegex)?.groups;
				keyName = key;
				let value = Storage.getItem(keyName, {});
				if (typeof value !== "object") value = {};
				Lodash.set(value, path, keyValue);
				result = Storage.setItem(keyName, value);
				break;
			}
			default:
				switch ($app) {
					case "Surge":
					case "Loon":
					case "Stash":
					case "Egern":
					case "Shadowrocket":
						result = $persistentStore.write(keyValue, keyName);
						break;
					case "Quantumult X":
						result = $prefs.setValueForKey(keyValue, keyName);
						break;
					case "Worker":
						Storage.data = Storage.data ?? {};
						Storage.data[keyName] = keyValue;
						result = true;
						break;
					case "Node.js":
						Storage.data = Storage.nodeBackend.load(Storage.dataFile);
						Storage.data[keyName] = keyValue;
						Storage.nodeBackend.write(Storage.dataFile, Storage.data);
						result = true;
						break;
					default:
						result = Storage.data?.[keyName] || null;
						break;
				}
				break;
		}
		return result;
	}

	/**
	 * 删除存储值。
	 * Remove value from persistent storage.
	 *
	 * 平台说明:
	 * Platform notes:
	 * - Quantumult X: `$prefs.removeValueForKey`
	 * - Surge: 通过 `$persistentStore.write(null, keyName)` 删除
	 * - 其余平台当前返回 `false`
	 *
	 * @param {string} keyName 键名或路径键 / Key or path key.
	 * @returns {boolean}
	 */
	static removeItem(keyName) {
		let result = false;
		switch (keyName.startsWith("@")) {
			case true: {
				const { key, path } = keyName.match(Storage.#nameRegex)?.groups;
				keyName = key;
				let value = Storage.getItem(keyName);
				if (typeof value !== "object") value = {};
				Lodash.unset(value, path);
				result = Storage.setItem(keyName, value);
				break;
			}
			default:
				switch ($app) {
					case "Surge":
						result = $persistentStore.write(null, keyName);
						break;
					case "Loon":
					case "Stash":
					case "Egern":
					case "Shadowrocket":
						result = false;
						break;
					case "Quantumult X":
						result = $prefs.removeValueForKey(keyName);
						break;
					case "Worker":
						Storage.data = Storage.data ?? {};
						delete Storage.data[keyName];
						result = true;
						break;
					case "Node.js":
						// result = false;
						Storage.data = Storage.nodeBackend.load(Storage.dataFile);
						delete Storage.data[keyName];
						Storage.nodeBackend.write(Storage.dataFile, Storage.data);
						result = true;
						break;
					default:
						result = false;
						break;
				}
				break;
		}
		return result;
	}

	/**
	 * 清空存储。
	 * Clear storage.
	 *
	 * @returns {boolean}
	 */
	static clear() {
		let result = false;
		switch ($app) {
			case "Surge":
			case "Loon":
			case "Stash":
			case "Egern":
			case "Shadowrocket":
				result = false;
				break;
			case "Quantumult X":
				result = $prefs.removeAllValues();
				break;
			case "Worker":
				Storage.data = {};
				result = true;
				break;
			case "Node.js":
				// result = false;
				Storage.data = Storage.nodeBackend.load(Storage.dataFile);
				Storage.data = {};
				Storage.nodeBackend.write(Storage.dataFile, Storage.data);
				result = true;
				break;
			default:
				result = false;
				break;
		}
		return result;
	}
}

const SIZEOF_SHORT = 2;
const SIZEOF_INT = 4;
const FILE_IDENTIFIER_LENGTH = 4;
const SIZE_PREFIX_LENGTH = 4;

const int32 = new Int32Array(2);
const float32 = new Float32Array(int32.buffer);
const float64 = new Float64Array(int32.buffer);
const isLittleEndian = new Uint16Array(new Uint8Array([1, 0]).buffer)[0] === 1;

var Encoding;
(function (Encoding) {
    Encoding[Encoding["UTF8_BYTES"] = 1] = "UTF8_BYTES";
    Encoding[Encoding["UTF16_STRING"] = 2] = "UTF16_STRING";
})(Encoding || (Encoding = {}));

class ByteBuffer {
    /**
     * Create a new ByteBuffer with a given array of bytes (`Uint8Array`)
     */
    constructor(bytes_) {
        this.bytes_ = bytes_;
        this.position_ = 0;
        this.text_decoder_ = new TextDecoder();
    }
    /**
     * Create and allocate a new ByteBuffer with a given size.
     */
    static allocate(byte_size) {
        return new ByteBuffer(new Uint8Array(byte_size));
    }
    clear() {
        this.position_ = 0;
    }
    /**
     * Get the underlying `Uint8Array`.
     */
    bytes() {
        return this.bytes_;
    }
    /**
     * Get the buffer's position.
     */
    position() {
        return this.position_;
    }
    /**
     * Set the buffer's position.
     */
    setPosition(position) {
        this.position_ = position;
    }
    /**
     * Get the buffer's capacity.
     */
    capacity() {
        return this.bytes_.length;
    }
    readInt8(offset) {
        return this.readUint8(offset) << 24 >> 24;
    }
    readUint8(offset) {
        return this.bytes_[offset];
    }
    readInt16(offset) {
        return this.readUint16(offset) << 16 >> 16;
    }
    readUint16(offset) {
        return this.bytes_[offset] | this.bytes_[offset + 1] << 8;
    }
    readInt32(offset) {
        return this.bytes_[offset] | this.bytes_[offset + 1] << 8 | this.bytes_[offset + 2] << 16 | this.bytes_[offset + 3] << 24;
    }
    readUint32(offset) {
        return this.readInt32(offset) >>> 0;
    }
    readInt64(offset) {
        return BigInt.asIntN(64, BigInt(this.readUint32(offset)) + (BigInt(this.readUint32(offset + 4)) << BigInt(32)));
    }
    readUint64(offset) {
        return BigInt.asUintN(64, BigInt(this.readUint32(offset)) + (BigInt(this.readUint32(offset + 4)) << BigInt(32)));
    }
    readFloat32(offset) {
        int32[0] = this.readInt32(offset);
        return float32[0];
    }
    readFloat64(offset) {
        int32[isLittleEndian ? 0 : 1] = this.readInt32(offset);
        int32[isLittleEndian ? 1 : 0] = this.readInt32(offset + 4);
        return float64[0];
    }
    writeInt8(offset, value) {
        this.bytes_[offset] = value;
    }
    writeUint8(offset, value) {
        this.bytes_[offset] = value;
    }
    writeInt16(offset, value) {
        this.bytes_[offset] = value;
        this.bytes_[offset + 1] = value >> 8;
    }
    writeUint16(offset, value) {
        this.bytes_[offset] = value;
        this.bytes_[offset + 1] = value >> 8;
    }
    writeInt32(offset, value) {
        this.bytes_[offset] = value;
        this.bytes_[offset + 1] = value >> 8;
        this.bytes_[offset + 2] = value >> 16;
        this.bytes_[offset + 3] = value >> 24;
    }
    writeUint32(offset, value) {
        this.bytes_[offset] = value;
        this.bytes_[offset + 1] = value >> 8;
        this.bytes_[offset + 2] = value >> 16;
        this.bytes_[offset + 3] = value >> 24;
    }
    writeInt64(offset, value) {
        this.writeInt32(offset, Number(BigInt.asIntN(32, value)));
        this.writeInt32(offset + 4, Number(BigInt.asIntN(32, value >> BigInt(32))));
    }
    writeUint64(offset, value) {
        this.writeUint32(offset, Number(BigInt.asUintN(32, value)));
        this.writeUint32(offset + 4, Number(BigInt.asUintN(32, value >> BigInt(32))));
    }
    writeFloat32(offset, value) {
        float32[0] = value;
        this.writeInt32(offset, int32[0]);
    }
    writeFloat64(offset, value) {
        float64[0] = value;
        this.writeInt32(offset, int32[isLittleEndian ? 0 : 1]);
        this.writeInt32(offset + 4, int32[isLittleEndian ? 1 : 0]);
    }
    /**
     * Return the file identifier.   Behavior is undefined for FlatBuffers whose
     * schema does not include a file_identifier (likely points at padding or the
     * start of a the root vtable).
     */
    getBufferIdentifier() {
        if (this.bytes_.length < this.position_ + SIZEOF_INT +
            FILE_IDENTIFIER_LENGTH) {
            throw new Error('FlatBuffers: ByteBuffer is too short to contain an identifier.');
        }
        let result = "";
        for (let i = 0; i < FILE_IDENTIFIER_LENGTH; i++) {
            result += String.fromCharCode(this.readInt8(this.position_ + SIZEOF_INT + i));
        }
        return result;
    }
    /**
     * Look up a field in the vtable, return an offset into the object, or 0 if the
     * field is not present.
     */
    __offset(bb_pos, vtable_offset) {
        const vtable = bb_pos - this.readInt32(bb_pos);
        return vtable_offset < this.readInt16(vtable) ? this.readInt16(vtable + vtable_offset) : 0;
    }
    /**
     * Initialize any Table-derived type to point to the union at the given offset.
     */
    __union(t, offset) {
        t.bb_pos = offset + this.readInt32(offset);
        t.bb = this;
        return t;
    }
    /**
     * Create a JavaScript string from UTF-8 data stored inside the FlatBuffer.
     * This allocates a new string and converts to wide chars upon each access.
     *
     * To avoid the conversion to string, pass Encoding.UTF8_BYTES as the
     * "optionalEncoding" argument. This is useful for avoiding conversion when
     * the data will just be packaged back up in another FlatBuffer later on.
     *
     * @param offset
     * @param opt_encoding Defaults to UTF16_STRING
     */
    __string(offset, opt_encoding) {
        offset += this.readInt32(offset);
        const length = this.readInt32(offset);
        offset += SIZEOF_INT;
        const utf8bytes = this.bytes_.subarray(offset, offset + length);
        if (opt_encoding === Encoding.UTF8_BYTES)
            return utf8bytes;
        else
            return this.text_decoder_.decode(utf8bytes);
    }
    /**
     * Handle unions that can contain string as its member, if a Table-derived type then initialize it,
     * if a string then return a new one
     *
     * WARNING: strings are immutable in JS so we can't change the string that the user gave us, this
     * makes the behaviour of __union_with_string different compared to __union
     */
    __union_with_string(o, offset) {
        if (typeof o === 'string') {
            return this.__string(offset);
        }
        return this.__union(o, offset);
    }
    /**
     * Retrieve the relative offset stored at "offset"
     */
    __indirect(offset) {
        return offset + this.readInt32(offset);
    }
    /**
     * Get the start of data of a vector whose offset is stored at "offset" in this object.
     */
    __vector(offset) {
        return offset + this.readInt32(offset) + SIZEOF_INT; // data starts after the length
    }
    /**
     * Get the length of a vector whose offset is stored at "offset" in this object.
     */
    __vector_len(offset) {
        return this.readInt32(offset + this.readInt32(offset));
    }
    __has_identifier(ident) {
        if (ident.length != FILE_IDENTIFIER_LENGTH) {
            throw new Error('FlatBuffers: file identifier must be length ' +
                FILE_IDENTIFIER_LENGTH);
        }
        for (let i = 0; i < FILE_IDENTIFIER_LENGTH; i++) {
            if (ident.charCodeAt(i) != this.readInt8(this.position() + SIZEOF_INT + i)) {
                return false;
            }
        }
        return true;
    }
    /**
     * A helper function for generating list for obj api
     */
    createScalarList(listAccessor, listLength) {
        const ret = [];
        for (let i = 0; i < listLength; ++i) {
            const val = listAccessor(i);
            if (val !== null) {
                ret.push(val);
            }
        }
        return ret;
    }
    /**
     * A helper function for generating list for obj api
     * @param listAccessor function that accepts an index and return data at that index
     * @param listLength listLength
     * @param res result list
     */
    createObjList(listAccessor, listLength) {
        const ret = [];
        for (let i = 0; i < listLength; ++i) {
            const val = listAccessor(i);
            if (val !== null) {
                ret.push(val.unpack());
            }
        }
        return ret;
    }
}

class Builder {
    /**
     * Create a FlatBufferBuilder.
     */
    constructor(opt_initial_size) {
        /** Minimum alignment encountered so far. */
        this.minalign = 1;
        /** The vtable for the current table. */
        this.vtable = null;
        /** The amount of fields we're actually using. */
        this.vtable_in_use = 0;
        /** Whether we are currently serializing a table. */
        this.isNested = false;
        /** Starting offset of the current struct/table. */
        this.object_start = 0;
        /** List of offsets of all vtables. */
        this.vtables = [];
        /** For the current vector being built. */
        this.vector_num_elems = 0;
        /** False omits default values from the serialized data */
        this.force_defaults = false;
        this.string_maps = null;
        this.text_encoder = new TextEncoder();
        let initial_size;
        if (!opt_initial_size) {
            initial_size = 1024;
        }
        else {
            initial_size = opt_initial_size;
        }
        /**
         * @type {ByteBuffer}
         * @private
         */
        this.bb = ByteBuffer.allocate(initial_size);
        this.space = initial_size;
    }
    clear() {
        this.bb.clear();
        this.space = this.bb.capacity();
        this.minalign = 1;
        this.vtable = null;
        this.vtable_in_use = 0;
        this.isNested = false;
        this.object_start = 0;
        this.vtables = [];
        this.vector_num_elems = 0;
        this.force_defaults = false;
        this.string_maps = null;
    }
    /**
     * In order to save space, fields that are set to their default value
     * don't get serialized into the buffer. Forcing defaults provides a
     * way to manually disable this optimization.
     *
     * @param forceDefaults true always serializes default values
     */
    forceDefaults(forceDefaults) {
        this.force_defaults = forceDefaults;
    }
    /**
     * Get the ByteBuffer representing the FlatBuffer. Only call this after you've
     * called finish(). The actual data starts at the ByteBuffer's current position,
     * not necessarily at 0.
     */
    dataBuffer() {
        return this.bb;
    }
    /**
     * Get the bytes representing the FlatBuffer. Only call this after you've
     * called finish().
     */
    asUint8Array() {
        return this.bb.bytes().subarray(this.bb.position(), this.bb.position() + this.offset());
    }
    /**
     * Prepare to write an element of `size` after `additional_bytes` have been
     * written, e.g. if you write a string, you need to align such the int length
     * field is aligned to 4 bytes, and the string data follows it directly. If all
     * you need to do is alignment, `additional_bytes` will be 0.
     *
     * @param size This is the of the new element to write
     * @param additional_bytes The padding size
     */
    prep(size, additional_bytes) {
        // Track the biggest thing we've ever aligned to.
        if (size > this.minalign) {
            this.minalign = size;
        }
        // Find the amount of alignment needed such that `size` is properly
        // aligned after `additional_bytes`
        const align_size = ((~(this.bb.capacity() - this.space + additional_bytes)) + 1) & (size - 1);
        // Reallocate the buffer if needed.
        while (this.space < align_size + size + additional_bytes) {
            const old_buf_size = this.bb.capacity();
            this.bb = Builder.growByteBuffer(this.bb);
            this.space += this.bb.capacity() - old_buf_size;
        }
        this.pad(align_size);
    }
    pad(byte_size) {
        for (let i = 0; i < byte_size; i++) {
            this.bb.writeInt8(--this.space, 0);
        }
    }
    writeInt8(value) {
        this.bb.writeInt8(this.space -= 1, value);
    }
    writeInt16(value) {
        this.bb.writeInt16(this.space -= 2, value);
    }
    writeInt32(value) {
        this.bb.writeInt32(this.space -= 4, value);
    }
    writeInt64(value) {
        this.bb.writeInt64(this.space -= 8, value);
    }
    writeFloat32(value) {
        this.bb.writeFloat32(this.space -= 4, value);
    }
    writeFloat64(value) {
        this.bb.writeFloat64(this.space -= 8, value);
    }
    /**
     * Add an `int8` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `int8` to add the buffer.
     */
    addInt8(value) {
        this.prep(1, 0);
        this.writeInt8(value);
    }
    /**
     * Add an `int16` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `int16` to add the buffer.
     */
    addInt16(value) {
        this.prep(2, 0);
        this.writeInt16(value);
    }
    /**
     * Add an `int32` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `int32` to add the buffer.
     */
    addInt32(value) {
        this.prep(4, 0);
        this.writeInt32(value);
    }
    /**
     * Add an `int64` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `int64` to add the buffer.
     */
    addInt64(value) {
        this.prep(8, 0);
        this.writeInt64(value);
    }
    /**
     * Add a `float32` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `float32` to add the buffer.
     */
    addFloat32(value) {
        this.prep(4, 0);
        this.writeFloat32(value);
    }
    /**
     * Add a `float64` to the buffer, properly aligned, and grows the buffer (if necessary).
     * @param value The `float64` to add the buffer.
     */
    addFloat64(value) {
        this.prep(8, 0);
        this.writeFloat64(value);
    }
    addFieldInt8(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addInt8(value);
            this.slot(voffset);
        }
    }
    addFieldInt16(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addInt16(value);
            this.slot(voffset);
        }
    }
    addFieldInt32(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addInt32(value);
            this.slot(voffset);
        }
    }
    addFieldInt64(voffset, value, defaultValue) {
        if (this.force_defaults || value !== defaultValue) {
            this.addInt64(value);
            this.slot(voffset);
        }
    }
    addFieldFloat32(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addFloat32(value);
            this.slot(voffset);
        }
    }
    addFieldFloat64(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addFloat64(value);
            this.slot(voffset);
        }
    }
    addFieldOffset(voffset, value, defaultValue) {
        if (this.force_defaults || value != defaultValue) {
            this.addOffset(value);
            this.slot(voffset);
        }
    }
    /**
     * Structs are stored inline, so nothing additional is being added. `d` is always 0.
     */
    addFieldStruct(voffset, value, defaultValue) {
        if (value != defaultValue) {
            this.nested(value);
            this.slot(voffset);
        }
    }
    /**
     * Structures are always stored inline, they need to be created right
     * where they're used.  You'll get this assertion failure if you
     * created it elsewhere.
     */
    nested(obj) {
        if (obj != this.offset()) {
            throw new TypeError('FlatBuffers: struct must be serialized inline.');
        }
    }
    /**
     * Should not be creating any other object, string or vector
     * while an object is being constructed
     */
    notNested() {
        if (this.isNested) {
            throw new TypeError('FlatBuffers: object serialization must not be nested.');
        }
    }
    /**
     * Set the current vtable at `voffset` to the current location in the buffer.
     */
    slot(voffset) {
        if (this.vtable !== null)
            this.vtable[voffset] = this.offset();
    }
    /**
     * @returns Offset relative to the end of the buffer.
     */
    offset() {
        return this.bb.capacity() - this.space;
    }
    /**
     * Doubles the size of the backing ByteBuffer and copies the old data towards
     * the end of the new buffer (since we build the buffer backwards).
     *
     * @param bb The current buffer with the existing data
     * @returns A new byte buffer with the old data copied
     * to it. The data is located at the end of the buffer.
     *
     * uint8Array.set() formally takes {Array<number>|ArrayBufferView}, so to pass
     * it a uint8Array we need to suppress the type check:
     * @suppress {checkTypes}
     */
    static growByteBuffer(bb) {
        const old_buf_size = bb.capacity();
        // Ensure we don't grow beyond what fits in an int.
        if (old_buf_size & 0xC0000000) {
            throw new Error('FlatBuffers: cannot grow buffer beyond 2 gigabytes.');
        }
        const new_buf_size = old_buf_size << 1;
        const nbb = ByteBuffer.allocate(new_buf_size);
        nbb.setPosition(new_buf_size - old_buf_size);
        nbb.bytes().set(bb.bytes(), new_buf_size - old_buf_size);
        return nbb;
    }
    /**
     * Adds on offset, relative to where it will be written.
     *
     * @param offset The offset to add.
     */
    addOffset(offset) {
        this.prep(SIZEOF_INT, 0); // Ensure alignment is already done.
        this.writeInt32(this.offset() - offset + SIZEOF_INT);
    }
    /**
     * Start encoding a new object in the buffer.  Users will not usually need to
     * call this directly. The FlatBuffers compiler will generate helper methods
     * that call this method internally.
     */
    startObject(numfields) {
        this.notNested();
        if (this.vtable == null) {
            this.vtable = [];
        }
        this.vtable_in_use = numfields;
        for (let i = 0; i < numfields; i++) {
            this.vtable[i] = 0; // This will push additional elements as needed
        }
        this.isNested = true;
        this.object_start = this.offset();
    }
    /**
     * Finish off writing the object that is under construction.
     *
     * @returns The offset to the object inside `dataBuffer`
     */
    endObject() {
        if (this.vtable == null || !this.isNested) {
            throw new Error('FlatBuffers: endObject called without startObject');
        }
        this.addInt32(0);
        const vtableloc = this.offset();
        // Trim trailing zeroes.
        let i = this.vtable_in_use - 1;
        // eslint-disable-next-line no-empty
        for (; i >= 0 && this.vtable[i] == 0; i--) { }
        const trimmed_size = i + 1;
        // Write out the current vtable.
        for (; i >= 0; i--) {
            // Offset relative to the start of the table.
            this.addInt16(this.vtable[i] != 0 ? vtableloc - this.vtable[i] : 0);
        }
        const standard_fields = 2; // The fields below:
        this.addInt16(vtableloc - this.object_start);
        const len = (trimmed_size + standard_fields) * SIZEOF_SHORT;
        this.addInt16(len);
        // Search for an existing vtable that matches the current one.
        let existing_vtable = 0;
        const vt1 = this.space;
        outer_loop: for (i = 0; i < this.vtables.length; i++) {
            const vt2 = this.bb.capacity() - this.vtables[i];
            if (len == this.bb.readInt16(vt2)) {
                for (let j = SIZEOF_SHORT; j < len; j += SIZEOF_SHORT) {
                    if (this.bb.readInt16(vt1 + j) != this.bb.readInt16(vt2 + j)) {
                        continue outer_loop;
                    }
                }
                existing_vtable = this.vtables[i];
                break;
            }
        }
        if (existing_vtable) {
            // Found a match:
            // Remove the current vtable.
            this.space = this.bb.capacity() - vtableloc;
            // Point table to existing vtable.
            this.bb.writeInt32(this.space, existing_vtable - vtableloc);
        }
        else {
            // No match:
            // Add the location of the current vtable to the list of vtables.
            this.vtables.push(this.offset());
            // Point table to current vtable.
            this.bb.writeInt32(this.bb.capacity() - vtableloc, this.offset() - vtableloc);
        }
        this.isNested = false;
        return vtableloc;
    }
    /**
     * Finalize a buffer, poiting to the given `root_table`.
     */
    finish(root_table, opt_file_identifier, opt_size_prefix) {
        const size_prefix = opt_size_prefix ? SIZE_PREFIX_LENGTH : 0;
        if (opt_file_identifier) {
            const file_identifier = opt_file_identifier;
            this.prep(this.minalign, SIZEOF_INT +
                FILE_IDENTIFIER_LENGTH + size_prefix);
            if (file_identifier.length != FILE_IDENTIFIER_LENGTH) {
                throw new TypeError('FlatBuffers: file identifier must be length ' +
                    FILE_IDENTIFIER_LENGTH);
            }
            for (let i = FILE_IDENTIFIER_LENGTH - 1; i >= 0; i--) {
                this.writeInt8(file_identifier.charCodeAt(i));
            }
        }
        this.prep(this.minalign, SIZEOF_INT + size_prefix);
        this.addOffset(root_table);
        if (size_prefix) {
            this.addInt32(this.bb.capacity() - this.space);
        }
        this.bb.setPosition(this.space);
    }
    /**
     * Finalize a size prefixed buffer, pointing to the given `root_table`.
     */
    finishSizePrefixed(root_table, opt_file_identifier) {
        this.finish(root_table, opt_file_identifier, true);
    }
    /**
     * This checks a required field has been set in a given table that has
     * just been constructed.
     */
    requiredField(table, field) {
        const table_start = this.bb.capacity() - table;
        const vtable_start = table_start - this.bb.readInt32(table_start);
        const ok = field < this.bb.readInt16(vtable_start) &&
            this.bb.readInt16(vtable_start + field) != 0;
        // If this fails, the caller will show what field needs to be set.
        if (!ok) {
            throw new TypeError('FlatBuffers: field ' + field + ' must be set');
        }
    }
    /**
     * Start a new array/vector of objects.  Users usually will not call
     * this directly. The FlatBuffers compiler will create a start/end
     * method for vector types in generated code.
     *
     * @param elem_size The size of each element in the array
     * @param num_elems The number of elements in the array
     * @param alignment The alignment of the array
     */
    startVector(elem_size, num_elems, alignment) {
        this.notNested();
        this.vector_num_elems = num_elems;
        this.prep(SIZEOF_INT, elem_size * num_elems);
        this.prep(alignment, elem_size * num_elems); // Just in case alignment > int.
    }
    /**
     * Finish off the creation of an array and all its elements. The array must be
     * created with `startVector`.
     *
     * @returns The offset at which the newly created array
     * starts.
     */
    endVector() {
        this.writeInt32(this.vector_num_elems);
        return this.offset();
    }
    /**
     * Encode the string `s` in the buffer using UTF-8. If the string passed has
     * already been seen, we return the offset of the already written string
     *
     * @param s The string to encode
     * @return The offset in the buffer where the encoded string starts
     */
    createSharedString(s) {
        if (!s) {
            return 0;
        }
        if (!this.string_maps) {
            this.string_maps = new Map();
        }
        if (this.string_maps.has(s)) {
            return this.string_maps.get(s);
        }
        const offset = this.createString(s);
        this.string_maps.set(s, offset);
        return offset;
    }
    /**
     * Encode the string `s` in the buffer using UTF-8. If a Uint8Array is passed
     * instead of a string, it is assumed to contain valid UTF-8 encoded data.
     *
     * @param s The string to encode
     * @return The offset in the buffer where the encoded string starts
     */
    createString(s) {
        if (s === null || s === undefined) {
            return 0;
        }
        let utf8;
        if (s instanceof Uint8Array) {
            utf8 = s;
        }
        else {
            utf8 = this.text_encoder.encode(s);
        }
        this.addInt8(0);
        this.startVector(1, utf8.length, 1);
        this.bb.setPosition(this.space -= utf8.length);
        this.bb.bytes().set(utf8, this.space);
        return this.endVector();
    }
    /**
     * Create a byte vector.
     *
     * @param v The bytes to add
     * @returns The offset in the buffer where the byte vector starts
     */
    createByteVector(v) {
        if (v === null || v === undefined) {
            return 0;
        }
        this.startVector(1, v.length, 1);
        this.bb.setPosition(this.space -= v.length);
        this.bb.bytes().set(v, this.space);
        return this.endVector();
    }
    /**
     * A helper function to pack an object
     *
     * @returns offset of obj
     */
    createObjectOffset(obj) {
        if (obj === null) {
            return 0;
        }
        if (typeof obj === 'string') {
            return this.createString(obj);
        }
        else {
            return obj.pack(this);
        }
    }
    /**
     * A helper function to pack a list of object
     *
     * @returns list of offsets of each non null object
     */
    createObjectOffsetList(list) {
        const ret = [];
        for (let i = 0; i < list.length; ++i) {
            const val = list[i];
            if (val !== null) {
                ret.push(this.createObjectOffset(val));
            }
            else {
                throw new TypeError('FlatBuffers: Argument for createObjectOffsetList cannot contain null.');
            }
        }
        return ret;
    }
    createStructOffsetList(list, startFunc) {
        startFunc(this, list.length);
        this.createObjectOffsetList(list.slice().reverse());
        return this.endVector();
    }
}

// Code by Claude
class SimplePrecisionMath {
    /**
     * 获取数字的小数位数
     */
    static getDecimalLength(num) {
        const str = String(num);
        const decimalIndex = str.indexOf(".");
        return decimalIndex === -1 ? 0 : str.length - decimalIndex - 1;
    }

    /**
     * 乘法
     */
    static multiply(a, b, decimals = 15) {
        const numA = Number(a.toFixed(decimals));
        const numB = Number(b.toFixed(decimals));

        const lenA = SimplePrecisionMath.getDecimalLength(numA);
        const lenB = SimplePrecisionMath.getDecimalLength(numB);

        const factorA = 10 ** lenA;
        const factorB = 10 ** lenB;

        const intA = Math.round(numA * factorA);
        const intB = Math.round(numB * factorB);

        const result = (intA * intB) / (factorA * factorB);

        return Number(result.toFixed(decimals));
    }

    /**
     * 除法
     */
    static divide(a, b, decimals = 15) {
        if (b === 0) {
            throw new Error("除数不能为0");
        }

        const numA = Number(a.toFixed(decimals));
        const numB = Number(b.toFixed(decimals));

        const lenA = SimplePrecisionMath.getDecimalLength(numA);
        const lenB = SimplePrecisionMath.getDecimalLength(numB);

        const factorA = 10 ** lenA;
        const factorB = 10 ** lenB;

        const intA = Math.round(numA * factorA);
        const intB = Math.round(numB * factorB);

        const result = (intA / intB) * (factorB / factorA);

        return Number(result.toFixed(decimals));
    }

    /**
     * 加法
     */
    static add(a, b, decimals = 15) {
        const numA = Number(a.toFixed(decimals));
        const numB = Number(b.toFixed(decimals));

        const lenA = SimplePrecisionMath.getDecimalLength(numA);
        const lenB = SimplePrecisionMath.getDecimalLength(numB);
        const maxLen = Math.max(lenA, lenB);
        const factor = 10 ** maxLen;

        const intA = Math.round(numA * factor);
        const intB = Math.round(numB * factor);

        return Number(((intA + intB) / factor).toFixed(decimals));
    }

    /**
     * 减法
     */
    static subtract(a, b, decimals = 15) {
        const numA = Number(a.toFixed(decimals));
        const numB = Number(b.toFixed(decimals));

        const lenA = SimplePrecisionMath.getDecimalLength(numA);
        const lenB = SimplePrecisionMath.getDecimalLength(numB);
        const maxLen = Math.max(lenA, lenB);
        const factor = 10 ** maxLen;

        const intA = Math.round(numA * factor);
        const intB = Math.round(numB * factor);

        return Number(((intA - intB) / factor).toFixed(decimals));
    }
}

class AirQuality {
    static Name = "AirQuality";
    static Version = "3.1.0";
    static Author = "Virgil Clyne & Wordless Echo";

    // Code by Claude
    static #CeilByPrecision(a, b) {
        // 获取 b 的小数位数
        const decimals = (b.toString().split(".")[1] || "").length;

        // 根据小数位数计算倍数
        const multiplier = 10 ** decimals;

        // 向上取整；参考 WeatherKit PR #107 以 EPSILON 容差修正二进制浮点导致的边界误判
        const scaled = a * multiplier;
        return Math.ceil(scaled - Number.EPSILON * Math.max(1, Math.abs(scaled)) * 8) / multiplier;
    }

    /**
     * 根据 AQI 数值定位其所属的分类等级（categoryIndex）。
     *
     * 作用：
     * - 在给定的 categories.ranges 中查找 index 落入的区间；
     * - 返回该区间对应的 categoryIndex，供主污染物判断与展示层分级使用。
     *
     * @param {number} index
     * 待判定的 AQI 指数值。
     *
     * @param {{
     *   ranges?: Array<{ categoryIndex: number, indexes: [number, number] }>
     * }} categories
     * 分类配置对象。
     * - ranges[*].indexes 为 [min, max] 区间；
     * - 使用 #CeilByPrecision 处理小数精度后再进行区间比较。
     *
     * @returns {number}
     * 命中的 categoryIndex；若 categories 无效或未命中区间，返回 -1。
     */

    static CategoryIndex(index, categories) {
        Console.info("☑️ CategoryIndex", `index: ${index}`);

        const failedCategoryIndex = -1;

        if (!categories?.ranges || !Array.isArray(categories.ranges) || categories.ranges.length === 0) {
            Console.debug(`categories: ${JSON.stringify(categories)}`);
            Console.error("GetPrimaryPollutant", "categories无效");
            return failedCategoryIndex;
        }

        const range = categories.ranges.find(({ indexes }) => {
            const [min, max] = indexes;
            return AirQuality.#CeilByPrecision(index, min) >= min && AirQuality.#CeilByPrecision(index, max) <= max;
        });
        if (!range) {
            Console.error("CategoryIndex", `找不到index: ${index}对应的category`);
            return failedCategoryIndex;
        }

        Console.info("✅ CategoryIndex", `categoryIndex: ${range.categoryIndex}`);
        return range.categoryIndex;
    }

    static CompareCategoryIndexes(todayCategoryIndex, yesterdayCategoryIndex) {
        Console.info("☑️ CompareCategoryIndexes", `todayCategoryIndex: ${todayCategoryIndex}`, `yesterdayCategoryIndex: ${yesterdayCategoryIndex}`);

        const { UNKNOWN, SAME, WORSE, BETTER } = AirQuality.Config.CompareCategoryIndexes;
        const today = Number(todayCategoryIndex);
        const yesterday = Number(yesterdayCategoryIndex);

        // -1、0 和 null 都表示“无可用等级”，不能参与好转/恶化比较。
        if (![today, yesterday].every(categoryIndex => Number.isFinite(categoryIndex) && categoryIndex > 0)) {
            Console.error("CompareCategoryIndexes", "categoryIndex无效");
            return UNKNOWN;
        } else {
            const diff = today - yesterday;
            if (diff === 0) {
                Console.info("✅ CompareCategoryIndexes");
                return SAME;
            } else if (diff > 0) {
                Console.info("✅ CompareCategoryIndexes");
                return WORSE;
            } else {
                Console.info("✅ CompareCategoryIndexes");
                return BETTER;
            }
        }
    }

    static ConvertUnits(pollutants, stpConversionFactors, pollutantScales) {
        Console.info("☑️ ConvertUnits");

        const friendlyUnits = AirQuality.Config.Units.Friendly;

        const convertedPollutants = pollutants.map(pollutant => {
            const pollutantScale = pollutantScales[pollutant.pollutantType];

            if (!pollutantScale) {
                Console.info("ConvertUnits", `No scale for ${pollutant.pollutantType}, skip`);
                return pollutant;
            }

            Console.info("ConvertUnits", `Converting ${pollutant.pollutantType}`);
            const amount = AirQuality.ConvertUnit(pollutant.amount, pollutant.units, pollutantScale.units, stpConversionFactors?.[pollutant.pollutantType] || -1, pollutantScale?.stpConversionFactor || -1);
            if (amount < 0) {
                Console.error(
                    "ConvertUnits",
                    `无法转换${pollutant.pollutantType}的单位`,
                    `${pollutant.amount} ${friendlyUnits[pollutant.units] ?? pollutant.units} (STP conversion factor: ${stpConversionFactors?.[pollutant.pollutantType] || -1}) -> ${amount} ${friendlyUnits[pollutantScale.units] ?? pollutantScale.units} (STP conversion factor: ${pollutantScale?.stpConversionFactor || -1})`,
                );
                return pollutant;
            }

            Console.info("ConvertUnits", `Converted ${pollutant.pollutantType}: ${amount} ${friendlyUnits[pollutantScale.units] ?? pollutantScale.units}`);
            return { ...pollutant, amount, units: pollutantScale.units };
        });
        Console.info("✅ ConvertUnits");
        return convertedPollutants;
    }

    /**
     * 修复污染物单位。
     *
     * 说明：
     * - 这是空气质量数据修复的统一入口（当前聚焦污染物单位修复）；
     * - 当前仅处理和风天气（QWeather）CO 单位场景：其 CO 原始单位为 mg/m3，
     *   需转换为 WeatherKit 使用的 µg/m3；
     * - 参考 WeatherKit PR #107（Horatio，Apache-2.0）的幂等修复：仅在明确标注
     *   mg/m3 时换算；Apple 原始 QWeather 产品的 CO 数值为 mg/m3 但可能误标为
     *   µg/m3，仅当入口显式声明 appleProduct 时按误标处理，避免对已归一化数据
     *   重复换算，也不按浓度大小猜测单位；
     * - 后续同类修复请统一收敛到本方法内，必要时可将本方法升级为 FixAirQuality。
     *
     * @param {any} airQuality - 空气质量数据对象
     * @param {{appleProduct?: boolean}} options - 仅 Apple 原始产品入口设为 true
     * @returns {any} 单位修复后的空气质量数据对象
     */
    static FixPollutantsUnits(airQuality, options = {}) {
        Console.info("☑️ FixPollutantsUnits");
        switch (airQuality?.metadata?.providerName) {
            case "和风天气":
            case "QWeather": {
                const { mgm3, ugm3 } = AirQuality.Config.Units.WeatherKit;
                airQuality = {
                    ...airQuality,
                    pollutants: airQuality?.pollutants?.map(pollutant => (pollutant?.pollutantType === "CO" && (pollutant.units === mgm3 || (options.appleProduct === true && pollutant.units === ugm3)) ? { ...pollutant, amount: AirQuality.ConvertUnit(pollutant.amount, mgm3, ugm3), units: ugm3 } : pollutant)),
                };
                break;
            }
            default: {
                Console.info(`Provider ${airQuality?.metadata?.providerName} is no need to fix.`);
                break;
            }
        }
        Console.info("✅ FixPollutantsUnits");
        return airQuality;
    }

    static #GetStpConversionFactors(airQuality) {
        Console.info("☑️ GetStpConversionFactors");

        switch (airQuality?.metadata?.providerName) {
            case "和风天气":
            case "BreezoMeter":
            default: {
                Console.info("✅ GetStpConversionFactors", `STP conversion factors for ${airQuality?.metadata?.providerName}: US`);
                return AirQuality.Config.STP_ConversionFactors.US;
            }
        }
    }

    static Pollutants2AQI(airQuality, Settings, options = {}) {
        Console.info("☑️ Pollutants2AQI");
        const algorithm = options?.algorithm ?? Settings?.AirQuality?.Calculate?.Algorithm;
        const forcePrimaryPollutant = options?.forcePrimaryPollutant ?? Settings?.AirQuality?.Current?.Index?.ForceCNPrimaryPollutants;
        const allowOverRange = options?.allowOverRange ?? Settings?.AirQuality?.Calculate?.AllowOverRange;

        const stpConversionFactors = AirQuality.#GetStpConversionFactors(airQuality);
        const scale = AirQuality.Config.Scales[algorithm] ?? AirQuality.Config.Scales.UBA;

        switch (algorithm) {
            case "None": {
                return airQuality;
            }
            case "EU_EAQI": {
                // PollutantsToEAQI
                Console.info("☑️ PollutantsToEAQI");
                airQuality = AirQuality.#PollutantsToAirQuality(airQuality.pollutants, scale, { stpConversionFactors, allowOverRange: false });
                Console.info("✅ PollutantsToEAQI");
                break;
            }
            case "WAQI_InstantCast_US": {
                // PollutantsToInstantCastUS
                Console.info("☑️ PollutantsToInstantCastUS", `allowOverRange: ${allowOverRange}`);
                airQuality = AirQuality.#PollutantsToAirQuality(airQuality.pollutants, scale, { stpConversionFactors, allowOverRange });
                Console.info("✅ PollutantsToInstantCastUS");
                break;
            }
            case "WAQI_InstantCast_CN":
            case "WAQI_InstantCast_CN_25_DRAFT": {
                // PollutantsToInstantCastCN12 / PollutantsToInstantCastCN25 / #PollutantsToInstantCastCN
                Console.info("☑️ PollutantsToInstantCastCN", `allowOverRange: ${allowOverRange}`, `forcePrimaryPollutant: ${forcePrimaryPollutant}`);
                airQuality = AirQuality.#PollutantsToAirQuality(airQuality.pollutants, scale, { stpConversionFactors, allowOverRange });

                const isNotAvailable = !forcePrimaryPollutant && airQuality.index <= 50;
                if (isNotAvailable) {
                    Console.info("PollutantsToInstantCastCN", `Max index of pollutants ${airQuality.primaryPollutant} = ${airQuality.index} is <= 50, primaryPollutant will be set to NOT_AVAILABLE.`);
                }

                airQuality = {
                    ...airQuality,
                    primaryPollutant: isNotAvailable ? "NOT_AVAILABLE" : airQuality.primaryPollutant,
                };
                Console.info("✅ PollutantsToInstantCastCN");
                break;
            }
            case "CN_DEATH_AQHI":
            case "CA_AQHI":
            case "HK_AQHI":
            case "CN_DEATH_HK_AQHI": {
                // PollutantsToAQHI
                Console.info("☑️ PollutantsToAQHI");
                airQuality = AirQuality.#PollutantsToAQHI(airQuality.pollutants, scale, { stpConversionFactors });
                airQuality = {
                    ...airQuality,
                    index: airQuality.categoryIndex,
                };
                Console.info("✅ PollutantsToAQHI");
                break;
            }
            case "AQHI_Multi_CN":
            case "AQHI_Multi_CN_HK": {
                Console.info("☑️ PollutantsToAQHIMulti");
                airQuality = AirQuality.#PollutantsToAQHIMulti(airQuality.pollutants, scale, { stpConversionFactors });
                airQuality = {
                    ...airQuality,
                    index: airQuality.categoryIndex,
                };
                Console.info("✅ PollutantsToAQHIMulti");
                break;
            }
            case "UBA":
            default: {
                // PollutantsToUBA
                Console.info("☑️ PollutantsToUBA");
                airQuality = AirQuality.#PollutantsToAirQuality(airQuality.pollutants, scale, { stpConversionFactors, allowOverRange: true });
                airQuality = {
                    ...airQuality,
                    index: airQuality.categoryIndex,
                };
                Console.info("✅ PollutantsToUBA");
                break;
            }
        }

        Console.info("✅ Pollutants2AQI");
        return airQuality;
    }

    static ConvertPollutants(airQuality, injectedPollutants, needInjectIndex, injectedIndex, Settings) {
        const unitsMode = Settings?.AirQuality?.Current?.Pollutants?.Units?.Mode || "Scale";
        Console.info("☑️ ConvertPollutants", `mode: ${unitsMode}`);

        const getScale = scaleName => {
            const scales = AirQuality.Config.Scales;
            switch (scaleName) {
                case scales.CN_AQHI.weatherKitScale.name:
                    return scales.CN_AQHI;
                case scales.HK_AQHI.weatherKitScale.name:
                    return scales.HK_AQHI;
                case scales.CA_AQHI.weatherKitScale.name:
                    return scales.CA_AQHI;
                case scales.HJ6332012.weatherKitScale.name:
                    return scales.WAQI_InstantCast_CN;
                case scales.EPA_NowCast.weatherKitScale.name:
                    return scales.WAQI_InstantCast_US;
                case scales.EU_EAQI.weatherKitScale.name:
                    return scales.EU_EAQI;
                default:
                    return scales[scaleName];
            }
        };

        const getPollutantScales = pollutantScales => {
            const { ugm3, ppb } = AirQuality.Config.Units.WeatherKit;
            const { US, EU } = AirQuality.Config.STP_ConversionFactors;
            const ugm3Scale = {
                OZONE: { units: ugm3, stpConversionFactor: -1 },
                NO2: { units: ugm3, stpConversionFactor: -1 },
                SO2: { units: ugm3, stpConversionFactor: -1 },
                CO: { units: ugm3, stpConversionFactor: -1 },
                C6H6: { units: ugm3, stpConversionFactor: -1 },
                NH3: { units: ugm3, stpConversionFactor: -1 },
                NO: { units: ugm3, stpConversionFactor: -1 },
            };
            const usPpbScale = {
                OZONE: { units: ppb, stpConversionFactor: US.OZONE },
                NO2: { units: ppb, stpConversionFactor: US.NO2 },
                SO2: { units: ppb, stpConversionFactor: US.SO2 },
                CO: { units: ppb, stpConversionFactor: US.CO },
                C6H6: { units: ppb, stpConversionFactor: US.C6H6 },
                NH3: { units: ppb, stpConversionFactor: US.NH3 },
                NO: { units: ppb, stpConversionFactor: US.NO },
            };
            const euPpbScale = {
                OZONE: { units: ppb, stpConversionFactor: EU.OZONE },
                NO2: { units: ppb, stpConversionFactor: EU.NO2 },
                SO2: { units: ppb, stpConversionFactor: EU.SO2 },
                CO: { units: ppb, stpConversionFactor: EU.CO },
                C6H6: { units: ppb, stpConversionFactor: EU.C6H6 },
                NH3: { units: ppb, stpConversionFactor: EU.NH3 },
                NO: { units: ppb, stpConversionFactor: EU.NO },
            };

            switch (unitsMode) {
                case "ugm3":
                    return { ...ugm3Scale, ...pollutantScales };
                case "EU_ppb":
                    return { ...euPpbScale, ...pollutantScales };
                case "US_ppb":
                    return { ...usPpbScale, ...pollutantScales };
                case "Force_ugm3":
                    return ugm3Scale;
                case "Force_EU_ppb":
                    return euPpbScale;
                case "Force_US_ppb":
                    return usPpbScale;
                case "Scale":
                default:
                    return pollutantScales;
            }
        };

        const replaceUnits = Settings?.AirQuality?.Current?.Pollutants?.Units?.Replace ?? [];
        const isIndexInjected = needInjectIndex && injectedIndex?.metadata && !injectedIndex.metadata.temporarilyUnavailable;
        const currentScale = isIndexInjected ? injectedIndex?.scale : airQuality?.scale;
        const scaleName = replaceUnits.find(name => AirQuality.ScaleMatches(currentScale, name));

        const pollutants = injectedPollutants?.metadata && !injectedPollutants.metadata.temporarilyUnavailable ? injectedPollutants.pollutants : airQuality?.pollutants;
        Console.info("✅ ConvertPollutants");
        if (replaceUnits.includes(scaleName)) {
            if (isIndexInjected && Settings?.AirQuality?.Current?.Index?.Provider === "Calculate" && unitsMode === "Scale") {
                Console.info("ConvertPollutants", `Use pollutants from iRingo`);
                return injectedIndex.pollutants;
            } else {
                const scale = getScale(scaleName);
                if (!scale) {
                    Console.error("ConvertPollutants", `Unsupported scale name: ${scaleName}`);
                    return pollutants;
                }

                return AirQuality.ConvertUnits(pollutants, AirQuality.#GetStpConversionFactors(airQuality), getPollutantScales(scale.pollutants));
            }
        } else {
            return pollutants;
        }
    }

    // Apple 的无版本 AQ scale 路径会解析到当前资源；仅自定义 scale 明确配置版本时才拼接。
    static ToWeatherKitScale = ({ name, version }) => (version ? `${name}.${version}` : name);

    static ScaleMatches = (scale, name) => scale === name || (scale?.startsWith(`${name}.`) && /^\d+$/.test(scale.slice(name.length + 1)));

    /**
     * 根据“昨日对比指数来源”和当前空气质量 scale，选择用于昨日对比计算的算法。
     * - Calculate: 直接采用用户配置算法
     * - QWeather / ColorfulCloudsCN: 固定使用国标 InstantCast
     * - WeatherKit: 根据 scale 自动映射到内置算法
     * @param {any} airQuality - 当前空气质量对象（用于读取 scale）
     * @param {any} Settings - 全局设置对象
     * @returns {string} 选中的算法名；无法匹配时返回空字符串
     */
    static chooseAlogrithm(airQuality, Settings) {
        Console.info("☑️ chooseAlogrithm", `currentIndexProvider: ${Settings?.AirQuality?.Comparison?.Yesterday?.IndexProvider}`);

        switch (Settings?.AirQuality?.Comparison?.Yesterday?.IndexProvider) {
            case "Calculate": {
                Console.info("✅ chooseAlogrithm", `algorithm: ${Settings?.AirQuality?.Calculate?.Algorithm}`);
                return Settings?.AirQuality?.Calculate?.Algorithm;
            }
            case "QWeather":
            case "ColorfulCloudsCN": {
                Console.info("✅ chooseAlogrithm", `algorithm: WAQI_InstantCast_CN`);
                return "WAQI_InstantCast_CN";
            }
            case "WeatherKit": {
                const scales = AirQuality.Config.Scales;

                if (AirQuality.ScaleMatches(airQuality?.scale, scales.HJ6332012.weatherKitScale.name)) {
                    Console.info("✅ chooseAlogrithm", `algorithm: WAQI_InstantCast_CN`);
                    return "WAQI_InstantCast_CN";
                } else if (AirQuality.ScaleMatches(airQuality?.scale, scales.EPA_NowCast.weatherKitScale.name)) {
                    Console.info("✅ chooseAlogrithm", `algorithm: WAQI_InstantCast_US`);
                    return "WAQI_InstantCast_US";
                } else {
                    const supportedScales = [scales.EU_EAQI.weatherKitScale.name, scales.UBA.weatherKitScale.name];
                    const currentScale = supportedScales.find(name => AirQuality.ScaleMatches(airQuality?.scale, name));
                    if (currentScale) {
                        Console.info("✅ chooseAlogrithm", `algorithm: ${currentScale}`);
                        return currentScale;
                    }

                    Console.error("chooseAlogrithm", "没有找到合适的内置算法");
                    return "";
                }
            }
            default: {
                Console.error("chooseAlogrithm", "未知的currentIndexProvider");
                return "";
            }
        }
    }

    /**
     * 为 providerName 附加空气质量标准描述。
     * @param {any} airQuality - 空气质量对象
     * @param {any} Settings - 全局设置对象
     * @returns {string} 带标准描述的 providerName
     */
    static appendScaleToProviderName(airQuality, Settings) {
        const providerName = airQuality?.metadata?.providerName;
        switch (providerName) {
            case "和风天气":
                return `${providerName}（国标，12年2月版）`;
            case "彩云天气": {
                const useUsa = airQuality?.scale === AirQuality.ToWeatherKitScale(AirQuality.Config.Scales.EPA_NowCast.weatherKitScale);
                return `${providerName}（${useUsa ? "美标，18年9月版" : "国标，12年2月版"}）`;
            }
            case "iRingo":
                switch (Settings?.AirQuality?.Calculate?.Algorithm) {
                    case "EU_EAQI":
                        return `${providerName} (ETC HE Report 2024/17)`;
                    case "WAQI_InstantCast_US":
                        return `${providerName} (WAQI InstantCast with EPA-454/B-24-002)`;
                    case "WAQI_InstantCast_CN":
                        return `${providerName} (InstantCast with HJ 633—2012)`;
                    case "WAQI_InstantCast_CN_25_DRAFT":
                        return `${providerName} (InstantCast with HJ 633 2025 DRAFT)`;
                    case "CN_DEATH_AQHI":
                        return `${providerName} (China CDC Death Risk AQHI)`;
                    case "CA_AQHI":
                        return `${providerName} (InstantCast with CA AQHI)`;
                    case "HK_AQHI":
                        return `${providerName} (InstantCast with HK AQHI)`;
                    case "CN_DEATH_HK_AQHI":
                        return `${providerName} (China CDC Death Risk + HK AQHI)`;
                    case "AQHI_Multi_CN":
                        return `${providerName} (AQHI-Multi for CN)`;
                    case "AQHI_Multi_CN_HK":
                        return `${providerName} (AQHI-Multi for CN+HK)`;
                    case "UBA":
                    default:
                        return `${providerName} (FB001846)`;
                }
            default:
                return providerName;
        }
    }

    /**
     * 计算单个污染物在目标标准下的 index。
     *
     * @param {{pollutantType: string, amount: number, units: string}} pollutant
     * 单个污染物数据。
     *
     * @param {string} pollutantType
     * 污染物类型（如 OZONE/PM2_5/NO2）。
     *
     * @param {{
     *   units: string,
     *   ranges: {
     *     min: { indexes: [number, number], amounts: [number, number] },
     *     max: { indexes: [number, number], amounts: [number, number] },
     *     value: Array<{ indexes: [number, number], amounts: [number, number] }>
     *   }
     * }} pollutantScale
     * 该污染物在目标标准下的分段阈值与单位。
     *
     * @param {Record<string, string>} friendlyUnits
     * 友好单位映射表（用于日志展示）。
     *
     * @returns {number}
     * 该污染物的 index；低于最小阈值时返回 min.indexes[0]；超上限时使用 max 区间外推。
     */
    static #ComputePollutantIndex(pollutant, pollutantType, pollutantScale, friendlyUnits) {
        if (!pollutantScale) {
            Console.warn("PollutantsToIndexes", `标准未定义污染物${pollutantType}，index将标记为-1`);
            return -1;
        }

        const { add, subtract, multiply, divide } = SimplePrecisionMath;

        Console.debug(`${pollutantType}: ${pollutant.amount} ${friendlyUnits[pollutant.units] ?? pollutant.units}`);

        const minValidAmount = pollutantScale.ranges.min.amounts[0];
        if (pollutant.amount < minValidAmount) {
            Console.error("PollutantsToIndexes", `${pollutantType}的含量无效：${pollutant.amount} ${friendlyUnits[pollutantScale.units]}需要 >= ${minValidAmount}`);
            return pollutantScale.ranges.min.indexes[0];
        }

        const isOverRange = pollutant.amount > pollutantScale.ranges.max.amounts[1];
        if (isOverRange) {
            Console.warn("PollutantsToIndexes", `检测到爆表指数！${pollutantType}：${pollutant.amount} ${friendlyUnits[pollutantScale.units]}`);
            Console.warn("PollutantsToIndexes", "注意身体！");
        }

        const { indexes, amounts } = isOverRange
            ? pollutantScale.ranges.max
            : pollutantScale.ranges.value.find(({ amounts }) => {
                  const [minAmount, maxAmount] = amounts;
                  return AirQuality.#CeilByPrecision(pollutant.amount, minAmount) >= minAmount && AirQuality.#CeilByPrecision(pollutant.amount, maxAmount) <= maxAmount;
              });
        Console.debug(`indexes: ${JSON.stringify(indexes)}`, `amounts: ${JSON.stringify(amounts)}`);

        const [minIndex, maxIndex] = indexes;
        const [minAmount, maxAmount] = amounts;
        const index = add(multiply(divide(subtract(maxIndex, minIndex), subtract(maxAmount, minAmount)), subtract(pollutant.amount, minAmount)), pollutant.amount > maxAmount ? maxIndex : minIndex);
        return index;
    }

    /**
     * 将污染物浓度映射为对应标准下的污染物指数（index）。
     *
     * 作用：
     * 1) 按 pollutantScales 定义，逐个污染物查找浓度区间；
     * 2) 使用 #ComputePollutantIndex 计算单污染物 index；
     * 3) 返回用于后续主污染物判定的一组 { pollutantType, index }。
     *
     * @param {Array<{pollutantType: string, amount: number, units: string}>} pollutants
     * 污染物列表。
     * - amount 的单位由 units 字段表示（如 µg/m³、mg/m³、ppb、ppm）。
     * - 进入该方法前应已与 pollutantScales 的目标单位对齐。
     *
     * @param {Record<string, {
     *   units: string,
     *   ranges: {
     *     min: { indexes: [number, number], amounts: [number, number] },
     *     max: { indexes: [number, number], amounts: [number, number] },
     *     value: Array<{ indexes: [number, number], amounts: [number, number] }>
     *   }
     * }>} pollutantScales
     * 指标标准定义，包含每种污染物的单位及分段阈值。
     *
     * @returns {Array<{pollutantType: string, index: number}>}
     * 每种标准污染物对应的 index 列表。
     * - 若标准所需污染物缺失，返回该污染物 index=-1。
     */
    static #PollutantsToIndexes(pollutants = [], pollutantScales) {
        return pollutants.map(pollutant => {
            const index = AirQuality.#ComputePollutantIndex(pollutant, pollutant.pollutantType, pollutantScales?.[pollutant.pollutantType], AirQuality.Config.Units.Friendly);
            pollutant.index = index;
            return pollutant;
        });
    }

    static PrimaryPollutant(pollutants = [], categories) {
        Console.info("☑️ PrimaryPollutant");
        const failedPollutant = { pollutantType: "NOT_AVAILABLE", index: -1, categoryIndex: -1 };

        if (!Array.isArray(pollutants) || pollutants.length === 0) {
            Console.debug(`pollutants: ${JSON.stringify(pollutants)}`);
            Console.error("PrimaryPollutant", "pollutants无效");
            return failedPollutant;
        }

        const indexesWithCategory = pollutants
            .filter(({ index }) => Number.isFinite(index))
            .map(pollutant => ({
                ...pollutant,
                categoryIndex: AirQuality.CategoryIndex(pollutant.index, categories),
            }))
            .sort((a, b) => b.index - a.index);

        if (indexesWithCategory.length === 0) {
            Console.debug(`pollutants: ${JSON.stringify(pollutants)}`, `indexesWithCategory: ${JSON.stringify(indexesWithCategory)}`);
            Console.error("PrimaryPollutant", "找不到有效的index");
            return failedPollutant;
        }

        const maxCategoryIndex = indexesWithCategory.reduce((max, { categoryIndex }) => (categoryIndex > max ? categoryIndex : max), Number.NEGATIVE_INFINITY);
        const primaryPollutants = indexesWithCategory.filter(({ categoryIndex }) => categoryIndex === maxCategoryIndex);

        if (primaryPollutants.length > 1) {
            Console.warn("PrimaryPollutant", `检测到多个同级别的污染物，maxCategoryIndex：${maxCategoryIndex}`);
            primaryPollutants.map(({ pollutantType, index }) => Console.warn("GetPrimaryPollutants", `${pollutantType}：${index}`));
        }

        const primaryPollutant = primaryPollutants[0];
        Console.info("✅ PrimaryPollutant", `primaryPollutant: ${JSON.stringify(primaryPollutant)}`);
        return primaryPollutant;
    }

    /**
     * 将污染物浓度转换为统一 airQuality 结构。
     *
     * 作用：
     * 1) 按 scale 定义将污染物转换到目标单位（可选）；
     * 2) 计算各污染物指数并确定主污染物；
     * 3) 产出 WeatherKit 风格 airQuality，并按需执行 index 上限裁剪。
     *
     * @param {Array<{pollutantType: string, amount: number, units: string}>} pollutants
     * 原始污染物数组。
     * - amount 的物理单位由每个元素的 units 字段决定（如 µg/m³、mg/m³、ppb、ppm）。
     *
     * @param {{
     *   weatherKitScale: {name: string, version?: string, maxIndex?: number},
     *   pollutants: Record<string, {units: string, stpConversionFactor?: number, ranges: any}>,
     *   categories: {significantIndex: number, ranges: Array<{categoryIndex: number, indexes: number[]}>}
     * }} scale
     * AQI 标准配置。
     * - scale.pollutants[*].units 为目标单位。
     * - scale.weatherKitScale.maxIndex 为可选 index 上限。
     *
     * @param {{
     *   stpConversionFactors?: Record<string, number>,
     *   allowOverRange?: boolean
     * }} [options]
     * 计算选项。
     * - stpConversionFactors：单位换算因子表（无量纲）。提供时会先执行单位转换。
     * - allowOverRange：是否允许 index 超出 maxIndex；默认 true。
     *
     * @returns {{
     *   index: number,
     *   isSignificant: boolean,
     *   categoryIndex: number,
     *   pollutants: Array<{pollutantType: string, amount: number, units: string}>,
     *   metadata: {providerName: string, temporarilyUnavailable: boolean},
     *   primaryPollutant: string,
     *   scale: string
     * } | {metadata: {providerName: string, temporarilyUnavailable: boolean}}}
     * 返回标准化 airQuality；当输入无效时返回 temporarilyUnavailable 结果。
     */
    static #PollutantsToAirQuality(pollutants, scale, options = {}) {
        Console.info("☑️ PollutantsToAirQuality");
        const stpConversionFactors = options?.stpConversionFactors;
        const allowOverRange = options?.allowOverRange ?? true;

        if (!Array.isArray(pollutants) || pollutants.length === 0) {
            Console.debug(`pollutants: ${JSON.stringify(pollutants)}`);
            Console.error("PollutantsToAirQuality", "pollutants无效");
            return { metadata: { providerName: "iRingo", temporarilyUnavailable: true } };
        }

        let newPollutants = [];
        if (stpConversionFactors) {
            newPollutants = AirQuality.ConvertUnits(pollutants, stpConversionFactors, scale.pollutants);
        }

        newPollutants = AirQuality.#PollutantsToIndexes(newPollutants, scale.pollutants);
        Console.debug("PollutantsToAirQuality", `convertedPollutants: ${JSON.stringify(newPollutants)}`);

        const primaryPollutant = AirQuality.PrimaryPollutant(newPollutants, scale.categories);
        const maxIndex = scale?.weatherKitScale?.maxIndex;
        const index = allowOverRange || !Number.isFinite(maxIndex) ? Math.round(primaryPollutant.index) : Math.min(Math.round(primaryPollutant.index), maxIndex);
        Console.info("✅ PollutantsToAirQuality");
        return {
            index,
            isSignificant: primaryPollutant.categoryIndex >= scale.categories.significantIndex,
            categoryIndex: primaryPollutant.categoryIndex,
            pollutants: newPollutants,
            metadata: { providerName: "iRingo", temporarilyUnavailable: false },
            primaryPollutant: primaryPollutant.pollutantType,
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };
    }

    /**
     * 将污染物浓度转换为空气质量健康指数（AQHI）。
     *
     * 公式来源：
     * [10.1016/j.atmosenv.2024.120473]{@link https://doi.org/10.1016/j.atmosenv.2024.120473}
     *
     * 健康风险增幅（%AR）：
     * %AR(total) = %AR(NO2) + %AR(SO2) + %AR(O3) + max(%AR(PM10), %AR(PM2.5))
     * %AR(X) = [exp(β(X) × C(X)) – 1] × 100
     * C(X) 为各污染物 3 小时移动平均浓度（µg/m³）。
     *
     * @param {Array<{pollutantType: string, amount: number, units: string}>} pollutants
     * @param {{ weatherKitScale: object, categories: object, betas: object }} scale
     * @param {{ stpConversionFactors?: object }} [options]
     * @returns {object} 标准化 airQuality 对象
     */
    static #PollutantsToAQHI(pollutants, scale, options = {}) {
        Console.info("☑️ PollutantsToAQHI");

        if (!Array.isArray(pollutants) || pollutants.length === 0) {
            Console.debug(`pollutants: ${JSON.stringify(pollutants)}`);
            Console.error("PollutantsToAQHI", "pollutants无效");
            return { metadata: { providerName: "iRingo", temporarilyUnavailable: true } };
        }

        const stpConversionFactors = options?.stpConversionFactors;
        const { ugm3 } = AirQuality.Config.Units.WeatherKit;

        // 先做单位转换（目标单位均为 µg/m³）
        const convertedPollutants = stpConversionFactors ? AirQuality.ConvertUnits(pollutants, stpConversionFactors, scale.pollutants) : pollutants;

        // 按 pollutantType 索引浓度
        const getAmount = type => {
            const p = convertedPollutants.find(({ pollutantType }) => pollutantType === type);
            if (!p) return null;
            if (p.units !== ugm3) {
                Console.warn("PollutantsToAQHI", `${type} 单位不是 µg/m³（${p.units}），跳过`);
                return null;
            }
            return p.amount;
        };

        const { betas } = scale;
        const ar = (beta, concentration) => {
            if (concentration === null || concentration < 0) return 0;
            return (Math.exp(beta * concentration) - 1) * 100;
        };

        const arNO2 = ar(betas.NO2 || 0, getAmount("NO2"));
        const arSO2 = ar(betas.SO2 || 0, getAmount("SO2"));
        const arO3 = ar(betas.O3 || 0, getAmount("OZONE"));
        const arPM10 = ar(betas.PM10 || 0, getAmount("PM10"));
        const arPM2_5 = ar(betas.PM2_5 || 0, getAmount("PM2_5"));
        const arPM = Math.max(arPM10, arPM2_5);

        const totalAR = arNO2 + arSO2 + arO3 + arPM;
        Console.info("PollutantsToAQHI", `%AR: NO2=${arNO2.toFixed(4)}, SO2=${arSO2.toFixed(4)}, O3=${arO3.toFixed(4)}, PM=${arPM.toFixed(4)} (PM10=${arPM10.toFixed(4)}, PM2.5=${arPM2_5.toFixed(4)}), total=${totalAR.toFixed(4)}`);

        // 设置每个污染物的内部 index 为它的 %AR 值
        convertedPollutants.forEach(p => {
            switch (p.pollutantType) {
                case "NO2":
                    p.index = arNO2;
                    break;
                case "SO2":
                    p.index = arSO2;
                    break;
                case "OZONE":
                    p.index = arO3;
                    break;
                case "PM10":
                    p.index = arPM10;
                    break;
                case "PM2_5":
                    p.index = arPM2_5;
                    break;
                default:
                    p.index = -1;
            }
        });

        // 将 %AR 映射到 1–11 的 categoryIndex (即 AQHI 指数)
        const categoryIndex = AirQuality.CategoryIndex(totalAR, scale.categories);

        // 以最大 %AR 对应的污染物作为主污染物
        const primaryPollutant = convertedPollutants.reduce((max, cur) => (cur.index > max.index ? cur : max), { pollutantType: "NOT_AVAILABLE", index: -1 });

        Console.info("✅ PollutantsToAQHI", `AQHI: ${categoryIndex}, primaryPollutant: ${primaryPollutant.pollutantType}`);
        return {
            index: totalAR,
            isSignificant: categoryIndex >= scale.categories.significantIndex,
            categoryIndex,
            pollutants: convertedPollutants,
            metadata: { providerName: "iRingo", temporarilyUnavailable: false },
            primaryPollutant: primaryPollutant.pollutantType,
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };
    }

    static #PollutantsToAQHIMulti(pollutants, scale, options = {}) {
        Console.info("☑️ PollutantsToAQHIMulti");

        if (!Array.isArray(pollutants) || pollutants.length === 0) {
            Console.debug(`pollutants: ${JSON.stringify(pollutants)}`);
            Console.error("PollutantsToAQHIMulti", "pollutants无效");
            return { metadata: { providerName: "iRingo", temporarilyUnavailable: true } };
        }

        const stpConversionFactors = options?.stpConversionFactors;
        const { ugm3 } = AirQuality.Config.Units.WeatherKit;
        const convertedPollutants = stpConversionFactors ? AirQuality.ConvertUnits(pollutants, stpConversionFactors, scale.pollutants) : pollutants;

        const getAmount = type => {
            const p = convertedPollutants.find(({ pollutantType }) => pollutantType === type);
            if (!p) return null;
            if (p.units !== ugm3) {
                Console.warn("PollutantsToAQHIMulti", `${type} 单位不是 µg/m³（${p.units}），跳过`);
                return null;
            }
            return p.amount;
        };

        const { beta, weights } = scale;
        const contributions = {
            OZONE: (weights.O3 || 0) * Math.max(getAmount("OZONE") || 0, 0),
            NO2: (weights.NO2 || 0) * Math.max(getAmount("NO2") || 0, 0),
            PM10: (weights.PM10 || 0) * Math.max(getAmount("PM10") || 0, 0),
            PM2_5: (weights.PM2_5 || 0) * Math.max(getAmount("PM2_5") || 0, 0),
            SO2: (weights.SO2 || 0) * Math.max(getAmount("SO2") || 0, 0),
        };
        // When risk(PM 10) > 1.2 * risk(PM 2.5)
        const usePM10 = contributions.PM10 > 0 && (contributions.PM2_5 <= 0 || contributions.PM10 > contributions.PM2_5 * 1.2);
        const pmContribution = usePM10 ? contributions.PM10 : contributions.PM2_5;
        const totalWeighted = contributions.OZONE + contributions.NO2 + contributions.SO2 + pmContribution;
        const totalRisk = (beta || 0) * totalWeighted;

        Console.info(
            "PollutantsToAQHIMulti",
            `risk: O3=${contributions.OZONE.toFixed(4)}, NO2=${contributions.NO2.toFixed(4)}, PM10=${contributions.PM10.toFixed(4)}, PM2.5=${contributions.PM2_5.toFixed(4)}, usePM10=${usePM10}, SO2=${contributions.SO2.toFixed(4)}, totalWeighted=${totalWeighted.toFixed(4)}, totalRisk=${totalRisk.toFixed(4)}`,
        );

        convertedPollutants.forEach(p => {
            switch (p.pollutantType) {
                case "OZONE":
                    p.index = contributions.OZONE;
                    break;
                case "NO2":
                    p.index = contributions.NO2;
                    break;
                case "PM10":
                    p.index = contributions.PM10;
                    break;
                case "PM2_5":
                    p.index = contributions.PM2_5;
                    break;
                case "SO2":
                    p.index = contributions.SO2;
                    break;
                default:
                    p.index = -1;
            }
        });

        const categoryIndex = AirQuality.CategoryIndex(totalRisk, scale.categories);
        const primaryPollutant = convertedPollutants.reduce((max, cur) => (cur.index > max.index ? cur : max), { pollutantType: "NOT_AVAILABLE", index: -1 });

        Console.info("✅ PollutantsToAQHIMulti", `AQHI: ${categoryIndex}, primaryPollutant: ${primaryPollutant.pollutantType}`);
        return {
            index: totalRisk,
            isSignificant: categoryIndex >= scale.categories.significantIndex,
            categoryIndex,
            pollutants: convertedPollutants,
            metadata: { providerName: "iRingo", temporarilyUnavailable: false },
            primaryPollutant: primaryPollutant.pollutantType,
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };
    }

    static Config = {
        Scales: {
            /**
             * LQI (DE) - Der Luftqualitätsindex (LQI) des Umweltbundesamtes
             * Germany Air Quality Index
             * [Der Luftqualitätsindex - LQI | Umweltbundesamt]{@link https://www.umweltbundesamt.de/themen/luft/luftqualitaet/der-luftqualitaetsindex-lqi}
             * [Überarbeitung des UBA LQI nach der Herausgabe der WHO AQG 2021]{@link https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/08_2025_uug.pdf}
             */
            UBA: {
                weatherKitScale: {
                    name: "UBA",
                },
                // Indexes below for calculation only, not for display
                categories: {
                    significantIndex: 4, // schlecht
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 0.99] }, // sehr gut
                        { categoryIndex: 2, indexes: [1, 1.99] }, // gut
                        { categoryIndex: 3, indexes: [2, 2.99] }, // mäßig
                        { categoryIndex: 4, indexes: [3, 3.99] }, // schlecht
                        { categoryIndex: 5, indexes: [4, Number.POSITIVE_INFINITY] }, // sehr schlecht
                    ],
                },
                pollutants: {
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 0.99], amounts: [0, 10] },
                            max: { indexes: [3, 3.99], amounts: [61, 100] },
                            value: [
                                { indexes: [0, 0.99], amounts: [0, 10] }, // sehr gut
                                { indexes: [1, 1.99], amounts: [11, 30] }, // gut
                                { indexes: [2, 2.99], amounts: [31, 60] }, // mäßig
                                { indexes: [3, 3.99], amounts: [61, 100] }, // schlecht
                                { indexes: [4, Number.POSITIVE_INFINITY], amounts: [101, Number.POSITIVE_INFINITY] }, // sehr schlecht
                            ],
                        },
                    },
                    PM10: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 0.99], amounts: [0, 9] },
                            max: { indexes: [3, 3.99], amounts: [55, 90] },
                            value: [
                                { indexes: [0, 0.99], amounts: [0, 9] }, // sehr gut
                                { indexes: [1, 1.99], amounts: [10, 27] }, // gut
                                { indexes: [2, 2.99], amounts: [28, 54] }, // mäßig
                                { indexes: [3, 3.99], amounts: [55, 90] }, // schlecht
                                { indexes: [4, Number.POSITIVE_INFINITY], amounts: [91, Number.POSITIVE_INFINITY] }, // sehr schlecht
                            ],
                        },
                    },
                    PM2_5: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 0.99], amounts: [0, 5] },
                            max: { indexes: [3, 3.99], amounts: [31, 50] },
                            value: [
                                { indexes: [0, 0.99], amounts: [0, 5] }, // sehr gut
                                { indexes: [1, 1.99], amounts: [6, 15] }, // gut
                                { indexes: [2, 2.99], amounts: [16, 30] }, // mäßig
                                { indexes: [3, 3.99], amounts: [31, 50] }, // schlecht
                                { indexes: [4, Number.POSITIVE_INFINITY], amounts: [51, Number.POSITIVE_INFINITY] }, // sehr schlecht
                            ],
                        },
                    },
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 0.99], amounts: [0, 24] },
                            max: { indexes: [3, 3.99], amounts: [145, 240] },
                            value: [
                                { indexes: [0, 0.99], amounts: [0, 24] }, // sehr gut
                                { indexes: [1, 1.99], amounts: [25, 72] }, // gut
                                { indexes: [2, 2.99], amounts: [73, 144] }, // mäßig
                                { indexes: [3, 3.99], amounts: [145, 240] }, // schlecht
                                { indexes: [4, Number.POSITIVE_INFINITY], amounts: [241, Number.POSITIVE_INFINITY] }, // sehr schlecht
                            ],
                        },
                    },
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 0.99], amounts: [0, 10] },
                            max: { indexes: [3, 3.99], amounts: [61, 100] },
                            value: [
                                { indexes: [0, 0.99], amounts: [0, 10] }, // sehr gut
                                { indexes: [1, 1.99], amounts: [11, 30] }, // gut
                                { indexes: [2, 2.99], amounts: [31, 60] }, // mäßig
                                { indexes: [3, 3.99], amounts: [61, 100] }, // schlecht
                                { indexes: [4, Number.POSITIVE_INFINITY], amounts: [101, Number.POSITIVE_INFINITY] }, // sehr schlecht
                            ],
                        },
                    },
                },
            },
            /**
             * EAQI (EU) - European Air Quality Index
             * [ETC HE Report 2024/17: EEA´s revision of the European air quality index bands]{@link https://www.eionet.europa.eu/etcs/etc-he/products/etc-he-products/etc-he-reports/etc-he-report-2024-17-eeas-revision-of-the-european-air-quality-index-bands}
             */
            EU_EAQI: {
                weatherKitScale: {
                    name: "EU.EAQI",
                    maxIndex: 60,
                },
                // Indexes below for calculation only, not for display
                categories: {
                    significantIndex: 4, // Poor
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 9] }, // Good
                        { categoryIndex: 2, indexes: [10, 19] }, // Fair
                        { categoryIndex: 3, indexes: [20, 29] }, // Moderate
                        { categoryIndex: 4, indexes: [30, 39] }, // Poor
                        { categoryIndex: 5, indexes: [40, 49] }, // Very Poor
                        { categoryIndex: 6, indexes: [50, Number.POSITIVE_INFINITY] }, // Extremely Poor
                    ],
                },
                pollutants: {
                    PM2_5: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 9], amounts: [0, 5] },
                            max: { indexes: [40, 49], amounts: [91, 140] },
                            value: [
                                { indexes: [0, 9], amounts: [0, 5] }, // Good
                                { indexes: [10, 19], amounts: [6, 15] }, // Fair
                                { indexes: [20, 29], amounts: [16, 50] }, // Moderate
                                { indexes: [30, 39], amounts: [51, 90] }, // Poor
                                { indexes: [40, 49], amounts: [91, 140] }, // Very Poor
                                { indexes: [50, Number.POSITIVE_INFINITY], amounts: [141, Number.POSITIVE_INFINITY] }, // Extremely Poor
                            ],
                        },
                    },
                    PM10: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 9], amounts: [0, 15] },
                            max: { indexes: [40, 49], amounts: [196, 270] },
                            value: [
                                { indexes: [0, 9], amounts: [0, 15] }, // Good
                                { indexes: [10, 19], amounts: [16, 45] }, // Fair
                                { indexes: [20, 29], amounts: [46, 120] }, // Moderate
                                { indexes: [30, 39], amounts: [121, 195] }, // Poor
                                { indexes: [40, 49], amounts: [196, 270] }, // Very Poor
                                { indexes: [50, Number.POSITIVE_INFINITY], amounts: [271, Number.POSITIVE_INFINITY] }, // Extremely Poor
                            ],
                        },
                    },
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 9], amounts: [0, 60] },
                            max: { indexes: [40, 49], amounts: [161, 180] },
                            value: [
                                { indexes: [0, 9], amounts: [0, 60] }, // Good
                                { indexes: [10, 19], amounts: [61, 100] }, // Fair
                                { indexes: [20, 29], amounts: [101, 120] }, // Moderate
                                { indexes: [30, 39], amounts: [121, 160] }, // Poor
                                { indexes: [40, 49], amounts: [161, 180] }, // Very Poor
                                { indexes: [50, Number.POSITIVE_INFINITY], amounts: [181, Number.POSITIVE_INFINITY] }, // Extremely Poor
                            ],
                        },
                    },
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 9], amounts: [0, 10] },
                            max: { indexes: [40, 49], amounts: [101, 150] },
                            value: [
                                { indexes: [0, 9], amounts: [0, 10] }, // Good
                                { indexes: [10, 19], amounts: [11, 25] }, // Fair
                                { indexes: [20, 29], amounts: [26, 60] }, // Moderate
                                { indexes: [30, 39], amounts: [61, 100] }, // Poor
                                { indexes: [40, 49], amounts: [101, 150] }, // Very Poor
                                { indexes: [50, Number.POSITIVE_INFINITY], amounts: [151, Number.POSITIVE_INFINITY] }, // Extremely Poor
                            ],
                        },
                    },
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 9], amounts: [0, 20] },
                            max: { indexes: [40, 49], amounts: [191, 275] },
                            value: [
                                { indexes: [0, 9], amounts: [0, 20] }, // Good
                                { indexes: [10, 19], amounts: [21, 40] }, // Fair
                                { indexes: [20, 29], amounts: [41, 125] }, // Moderate
                                { indexes: [30, 39], amounts: [126, 190] }, // Poor
                                { indexes: [40, 49], amounts: [191, 275] }, // Very Poor
                                { indexes: [50, Number.POSITIVE_INFINITY], amounts: [276, Number.MAX_VALUE] }, // Extremely Poor
                            ],
                        },
                    },
                },
            },
            /**
             * China AQI standard.
             * [环境空气质量指数（AQI）技术规定（试行）]{@link https://www.mee.gov.cn/ywgz/fgbz/bz/bzwb/jcffbz/201203/t20120302_224166.shtml}
             */
            HJ6332012: {
                weatherKitScale: {
                    name: "HJ6332012",
                },
                categories: {
                    significantIndex: 3, // 轻度污染
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 50] }, // 优
                        { categoryIndex: 2, indexes: [51, 100] }, // 良
                        { categoryIndex: 3, indexes: [101, 150] }, // 轻度污染
                        { categoryIndex: 4, indexes: [151, 200] }, // 中度污染
                        { categoryIndex: 5, indexes: [201, 300] }, // 重度污染
                        { categoryIndex: 6, indexes: [301, 500] }, // 严重污染
                    ],
                },
                pollutants: {
                    SO2_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [2101, 2620] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 150] },
                                { indexes: [101, 150], amounts: [151, 475] },
                                { indexes: [151, 200], amounts: [476, 800] },
                                { indexes: [201, 300], amounts: [801, 1600] },
                                { indexes: [301, 400], amounts: [1601, 2100] },
                                { indexes: [401, 500], amounts: [2101, 2620] },
                            ],
                        },
                    },
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 150] },
                            max: { indexes: [151, 200], amounts: [651, 800] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 150] },
                                { indexes: [51, 100], amounts: [151, 500] },
                                { indexes: [101, 150], amounts: [501, 650] },
                                { indexes: [151, 200], amounts: [651, 800] },
                                // 二氧化硫（SO2）1小时平均浓度高于800 ug/m3的，不再进行其空气质量分指数计算，二氧化硫（SO2）空气质量分指数按24小时平均浓度计算的分指数报告。
                            ],
                        },
                    },
                    NO2_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 40] },
                            max: { indexes: [401, 500], amounts: [751, 940] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 40] },
                                { indexes: [51, 100], amounts: [41, 80] },
                                { indexes: [101, 150], amounts: [81, 180] },
                                { indexes: [151, 200], amounts: [181, 280] },
                                { indexes: [201, 300], amounts: [281, 565] },
                                { indexes: [301, 400], amounts: [566, 750] },
                                { indexes: [401, 500], amounts: [751, 940] },
                            ],
                        },
                    },
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [401, 500], amounts: [3091, 3840] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 200] },
                                { indexes: [101, 150], amounts: [201, 700] },
                                { indexes: [151, 200], amounts: [701, 1200] },
                                { indexes: [201, 300], amounts: [1201, 2340] },
                                { indexes: [301, 400], amounts: [2341, 3090] },
                                { indexes: [401, 500], amounts: [3091, 3840] },
                            ],
                        },
                    },
                    PM10_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [501, 600] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 150] },
                                { indexes: [101, 150], amounts: [151, 250] },
                                { indexes: [151, 200], amounts: [251, 350] },
                                { indexes: [201, 300], amounts: [351, 420] },
                                { indexes: [301, 400], amounts: [421, 500] },
                                { indexes: [401, 500], amounts: [501, 600] },
                            ],
                        },
                    },
                    CO_24H: {
                        units: "MILLIGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 2] },
                            max: { indexes: [401, 500], amounts: [49, 60] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 2] },
                                { indexes: [51, 100], amounts: [3, 4] },
                                { indexes: [101, 150], amounts: [5, 14] },
                                { indexes: [151, 200], amounts: [15, 24] },
                                { indexes: [201, 300], amounts: [25, 36] },
                                { indexes: [301, 400], amounts: [37, 48] },
                                { indexes: [401, 500], amounts: [49, 60] },
                            ],
                        },
                    },
                    CO: {
                        units: "MILLIGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 5] },
                            max: { indexes: [401, 500], amounts: [121, 150] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 5] },
                                { indexes: [51, 100], amounts: [6, 10] },
                                { indexes: [101, 150], amounts: [11, 35] },
                                { indexes: [151, 200], amounts: [36, 60] },
                                { indexes: [201, 300], amounts: [61, 90] },
                                { indexes: [301, 400], amounts: [91, 120] },
                                { indexes: [401, 500], amounts: [121, 150] },
                            ],
                        },
                    },
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 160] },
                            max: { indexes: [401, 500], amounts: [1001, 1200] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 160] },
                                { indexes: [51, 100], amounts: [161, 200] },
                                { indexes: [101, 150], amounts: [201, 300] },
                                { indexes: [151, 200], amounts: [301, 400] },
                                { indexes: [201, 300], amounts: [401, 800] },
                                { indexes: [301, 400], amounts: [801, 1000] },
                                { indexes: [401, 500], amounts: [1001, 1200] },
                            ],
                        },
                    },
                    OZONE_8H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [201, 300], amounts: [266, 800] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 160] },
                                { indexes: [101, 150], amounts: [161, 215] },
                                { indexes: [151, 200], amounts: [216, 265] },
                                { indexes: [201, 300], amounts: [266, 800] },
                                // 臭氧（O3）8小时平均浓度值高于800 ug/m3的，不再进行其空气质量分指数计算，臭氧（O3）空气质量分指数按1小时平均浓度计算的分指数报告。
                            ],
                        },
                    },
                    PM2_5_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [401, 500], amounts: [351, 500] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 35] },
                                { indexes: [51, 100], amounts: [36, 75] },
                                { indexes: [101, 150], amounts: [76, 115] },
                                { indexes: [151, 200], amounts: [116, 150] },
                                { indexes: [201, 300], amounts: [151, 250] },
                                { indexes: [301, 400], amounts: [251, 350] },
                                { indexes: [401, 500], amounts: [351, 500] },
                            ],
                        },
                    },
                },
            },
            /**
             * China AQI standard (2025 draft).
             * [关于公开征求《环境空气质量标准（征求意见稿）》等3项生态环境标准意见的通知]{@link https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202512/t20251215_1137858.html}
             */
            HJ6332025_DRAFT: {
                weatherKitScale: {
                    name: "HJ6332012",
                },
                categories: {
                    significantIndex: 3, // 轻度污染
                    ranges: [
                        { categoryIndex: 1, indexes: [1, 50] }, // 优
                        { categoryIndex: 2, indexes: [51, 100] }, // 良
                        { categoryIndex: 3, indexes: [101, 150] }, // 轻度污染
                        { categoryIndex: 4, indexes: [151, 200] }, // 中度污染
                        { categoryIndex: 5, indexes: [201, 300] }, // 重度污染
                        { categoryIndex: 6, indexes: [301, 500] }, // 严重污染
                    ],
                },
                pollutants: {
                    SO2_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [2101, 2620] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 150] },
                                { indexes: [101, 150], amounts: [151, 475] },
                                { indexes: [151, 200], amounts: [476, 800] },
                                { indexes: [201, 300], amounts: [801, 1600] },
                                { indexes: [301, 400], amounts: [1601, 2100] },
                                { indexes: [401, 500], amounts: [2101, 2620] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 150] },
                            max: { indexes: [200, 200], amounts: [801, Number.POSITIVE_INFINITY] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 150] },
                                { indexes: [51, 100], amounts: [151, 500] },
                                { indexes: [101, 150], amounts: [501, 650] },
                                { indexes: [151, 200], amounts: [651, 800] },
                                // SO2 1小时平均浓度值高于800 μg/m3的，IAQI按照200计。
                                { indexes: [200, 200], amounts: [801, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    NO2_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 40] },
                            max: { indexes: [401, 500], amounts: [751, 940] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 40] },
                                { indexes: [51, 100], amounts: [41, 80] },
                                { indexes: [101, 150], amounts: [81, 180] },
                                { indexes: [151, 200], amounts: [181, 280] },
                                { indexes: [201, 300], amounts: [281, 565] },
                                { indexes: [301, 400], amounts: [566, 750] },
                                { indexes: [401, 500], amounts: [751, 940] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [401, 500], amounts: [3091, 3840] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 200] },
                                { indexes: [101, 150], amounts: [201, 700] },
                                { indexes: [151, 200], amounts: [701, 1200] },
                                { indexes: [201, 300], amounts: [1201, 2340] },
                                { indexes: [301, 400], amounts: [2341, 3090] },
                                { indexes: [401, 500], amounts: [3091, 3840] },
                            ],
                        },
                    },
                    CO_24H: {
                        units: "MILLIGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 2] },
                            max: { indexes: [401, 500], amounts: [49, 60] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 2] },
                                { indexes: [51, 100], amounts: [3, 4] },
                                { indexes: [101, 150], amounts: [5, 14] },
                                { indexes: [151, 200], amounts: [15, 24] },
                                { indexes: [201, 300], amounts: [25, 36] },
                                { indexes: [301, 400], amounts: [37, 48] },
                                { indexes: [401, 500], amounts: [49, 60] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    CO: {
                        units: "MILLIGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 5] },
                            max: { indexes: [401, 500], amounts: [121, 150] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 5] },
                                { indexes: [51, 100], amounts: [6, 10] },
                                { indexes: [101, 150], amounts: [11, 35] },
                                { indexes: [151, 200], amounts: [36, 60] },
                                { indexes: [201, 300], amounts: [61, 90] },
                                { indexes: [301, 400], amounts: [91, 120] },
                                { indexes: [401, 500], amounts: [121, 150] },
                            ],
                        },
                    },
                    OZONE_8H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [300, 300], amounts: [801, Number.POSITIVE_INFINITY] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 160] },
                                { indexes: [101, 150], amounts: [161, 215] },
                                { indexes: [151, 200], amounts: [216, 265] },
                                { indexes: [201, 300], amounts: [266, 800] },
                                // O3 8小时平均浓度值高于800 μg/m3的，IAQI按照300计。
                                { indexes: [300, 300], amounts: [801, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 160] },
                            max: { indexes: [401, 500], amounts: [1001, 1200] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 160] },
                                { indexes: [51, 100], amounts: [161, 200] },
                                { indexes: [101, 150], amounts: [201, 300] },
                                { indexes: [151, 200], amounts: [301, 400] },
                                { indexes: [201, 300], amounts: [401, 800] },
                                { indexes: [301, 400], amounts: [801, 1000] },
                                { indexes: [401, 500], amounts: [1001, 1200] },
                            ],
                        },
                    },
                    PM10_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [501, 600] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 120] },
                                { indexes: [101, 150], amounts: [121, 250] },
                                { indexes: [151, 200], amounts: [251, 350] },
                                { indexes: [201, 300], amounts: [351, 420] },
                                { indexes: [301, 400], amounts: [421, 500] },
                                { indexes: [401, 500], amounts: [501, 600] },
                            ],
                        },
                    },
                    PM2_5_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [401, 500], amounts: [351, 500] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 30] },
                                { indexes: [51, 100], amounts: [31, 60] },
                                { indexes: [101, 150], amounts: [61, 115] },
                                { indexes: [151, 200], amounts: [116, 150] },
                                { indexes: [201, 300], amounts: [151, 250] },
                                { indexes: [301, 400], amounts: [251, 350] },
                                { indexes: [401, 500], amounts: [351, 500] },
                            ],
                        },
                    },
                },
            },
            /**
             * US AQI standard, not equal to NowCast.
             * [Technical Assistance Document for the Reporting of Daily Air Quality – the Air Quality Index (AQI) (EPA 454/B-24-002, May 2024)]{@link https://document.airnow.gov/technical-assistance-document-for-the-reporting-of-daily-air-quailty.pdf}
             */
            EPA_NowCast: {
                weatherKitScale: {
                    name: "EPA_NowCast",
                },
                categories: {
                    significantIndex: 3, // Unhealthy for Sensitive Groups
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 50] }, // Good
                        { categoryIndex: 2, indexes: [51, 100] }, // Moderate
                        { categoryIndex: 3, indexes: [101, 150] }, // Unhealthy for Sensitive Groups
                        { categoryIndex: 4, indexes: [151, 200] }, // Unhealthy
                        { categoryIndex: 5, indexes: [201, 300] }, // Very Unhealthy
                        { categoryIndex: 6, indexes: [301, Number.POSITIVE_INFINITY] }, // Hazardous
                    ],
                },
                pollutants: {
                    OZONE_8H: {
                        units: "PARTS_PER_MILLION",
                        stpConversionFactor: 1.96189649169881,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 0.054] },
                            max: { indexes: [201, 300], amounts: [0.106, 0.2] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 0.054] }, // Good
                                { indexes: [51, 100], amounts: [0.055, 0.07] }, // Moderate
                                { indexes: [101, 150], amounts: [0.071, 0.085] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [0.086, 0.105] }, // Unhealthy
                                { indexes: [201, 300], amounts: [0.106, 0.2] }, // Very Unhealthy
                                // Note 2:
                                // 8-hour O3 values do not define higher AQI values (≥ 301).
                                // AQI values of 301 or higher are calculated with 1-hour O3 concentrations.
                                { indexes: [301, Number.POSITIVE_INFINITY], amounts: [0.201, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    OZONE: {
                        units: "PARTS_PER_MILLION",
                        stpConversionFactor: 1.96189649169881,
                        ranges: {
                            min: { indexes: [101, 150], amounts: [0.125, 0.164] },
                            max: { indexes: [301, 500], amounts: [0.405, 0.604] },
                            value: [
                                // Note 1:
                                // Areas are generally required to report the AQI based on 8-hour O3 values. However,
                                // there are a small number of areas where an AQI based on 1-hour O3 values would be more precautionary.
                                // In these cases, in addition to calculating the 8-hour O3 index value,
                                // the 1-hour O3 value may be calculated, and the maximum of the two values reported.
                                { indexes: [101, 150], amounts: [0.125, 0.164] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [0.165, 0.204] }, // Unhealthy
                                { indexes: [201, 300], amounts: [0.205, 0.404] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [0.405, 0.604] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [0.605, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    PM2_5_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 9] },
                            max: { indexes: [301, 500], amounts: [225.5, 325.4] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 9] }, // Good
                                { indexes: [51, 100], amounts: [9.1, 35.4] }, // Moderate
                                { indexes: [101, 150], amounts: [35.5, 55.4] }, // Unhealthy for Sensitive Groups
                                // Note 3 of PM2.5 can be found in EPA 454/B-18-007:
                                // If a different SHL for PM2.5 is promulgated, these numbers will change accordingly.
                                //
                                // It is believed that they forgot to remove this note
                                { indexes: [151, 200], amounts: [55.5, 125.4] }, // Unhealthy
                                { indexes: [201, 300], amounts: [125.5, 225.4] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [225.5, 325.4] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [325.5, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    PM10_24H: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 54] },
                            max: { indexes: [301, 500], amounts: [425, 604] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 54] }, // Good
                                { indexes: [51, 100], amounts: [55, 154] }, // Moderate
                                { indexes: [101, 150], amounts: [155, 254] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [255, 354] }, // Unhealthy
                                { indexes: [201, 300], amounts: [355, 424] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [425, 604] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [605, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    CO_8H: {
                        units: "PARTS_PER_MILLION",
                        stpConversionFactor: 1.14491990608754,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 4.4] },
                            max: { indexes: [301, 500], amounts: [30.5, 50.4] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 4.4] }, // Good
                                { indexes: [51, 100], amounts: [4.5, 9.4] }, // Moderate
                                { indexes: [101, 150], amounts: [9.5, 12.4] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [12.5, 15.4] }, // Unhealthy
                                { indexes: [201, 300], amounts: [15.5, 30.4] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [30.5, 50.4] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [50.5, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    SO2: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 2.618396263625692,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [301, 500], amounts: [605, 1004] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 35] }, // Good
                                { indexes: [51, 100], amounts: [36, 75] }, // Moderate
                                { indexes: [101, 150], amounts: [76, 185] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [186, 304] }, // Unhealthy
                                // Note 3 of SO2:
                                // 1-hour SO2 values do not define higher AQI values (≥ 200).
                                // AQI values of 200 or greater are calculated with 24-hour SO2 concentrations.
                                //
                                // It is believed that they forgot to remove this note
                                { indexes: [201, 300], amounts: [305, 604] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [605, 1004] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [1005, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    NO2: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 1.880472698306222,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 53] },
                            max: { indexes: [301, 500], amounts: [1250, 2049] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 53] }, // Good
                                { indexes: [51, 100], amounts: [54, 100] }, // Moderate
                                { indexes: [101, 150], amounts: [101, 360] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [361, 649] }, // Unhealthy
                                { indexes: [201, 300], amounts: [650, 1249] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [1250, 2049] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [2050, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                },
            },
            /**
             * WAQI InstantCast in EPA_NowCast. Basically is a method to calculate indexes based on 1-hour pollutants.
             * [A Beginner's Guide to Air Quality Instant-Cast and Now-Cast.]{@link https://aqicn.org/faq/2015-03-15/air-quality-nowcast-a-beginners-guide/}
             * [Ozone AQI Scale update]{@link https://aqicn.org/faq/2016-08-10/ozone-aqi-scale-update/}
             */
            WAQI_InstantCast_US: {
                weatherKitScale: {
                    name: "EPA_NowCast",
                    maxIndex: 500,
                },
                categories: {
                    significantIndex: 3, // Unhealthy for Sensitive Groups
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 50] }, // Good
                        { categoryIndex: 2, indexes: [51, 100] }, // Moderate
                        { categoryIndex: 3, indexes: [101, 150] }, // Unhealthy for Sensitive Groups
                        { categoryIndex: 4, indexes: [151, 200] }, // Unhealthy
                        { categoryIndex: 5, indexes: [201, 300] }, // Very Unhealthy
                        { categoryIndex: 6, indexes: [301, Number.POSITIVE_INFINITY] }, // Hazardous
                    ],
                },
                // Eventually we will convert it to ppb
                pollutants: {
                    // [Ozone AQI Scale update](https://aqicn.org/faq/2016-08-10/ozone-aqi-scale-update/)
                    OZONE: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 1.96189649169881,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 62.5] },
                            max: { indexes: [301, 500], amounts: [405.1, 605] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 62.5] }, // Good
                                { indexes: [51, 100], amounts: [62.6, 101.5] }, // Moderate
                                { indexes: [101, 150], amounts: [101.6, 152.5] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [152.6, 205] }, // Unhealthy
                                { indexes: [201, 300], amounts: [205.1, 405] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [405.1, 605] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [605.1, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    PM2_5: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 9] },
                            max: { indexes: [301, 500], amounts: [225.5, 325.4] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 9] }, // Good
                                { indexes: [51, 100], amounts: [9.1, 35.4] }, // Moderate
                                { indexes: [101, 150], amounts: [35.5, 55.4] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [55.5, 125.4] }, // Unhealthy
                                { indexes: [201, 300], amounts: [125.5, 225.4] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [225.5, 325.4] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [325.5, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    PM10: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 54] },
                            max: { indexes: [301, 500], amounts: [425, 604] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 54] }, // Good
                                { indexes: [51, 100], amounts: [55, 154] }, // Moderate
                                { indexes: [101, 150], amounts: [155, 254] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [255, 354] }, // Unhealthy
                                { indexes: [201, 300], amounts: [355, 424] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [425, 604] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [605, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    CO: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 1.144511152104645,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 4400] },
                            max: { indexes: [301, 500], amounts: [30401, 50400] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 4400] }, // Good
                                { indexes: [51, 100], amounts: [4401, 9400] }, // Moderate
                                { indexes: [101, 150], amounts: [9401, 12400] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [12401, 15400] }, // Unhealthy
                                { indexes: [201, 300], amounts: [15401, 30400] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [30401, 50400] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [50401, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    SO2: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 2.618396263625692,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [301, 500], amounts: [605, 1004] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 35] }, // Good
                                { indexes: [51, 100], amounts: [36, 75] }, // Moderate
                                { indexes: [101, 150], amounts: [76, 185] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [186, 304] }, // Unhealthy
                                { indexes: [201, 300], amounts: [305, 604] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [605, 1004] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [1005, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                    NO2: {
                        units: "PARTS_PER_BILLION",
                        stpConversionFactor: 1.880472698306222,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 53] },
                            max: { indexes: [301, 500], amounts: [1250, 2049] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 53] }, // Good
                                { indexes: [51, 100], amounts: [54, 100] }, // Moderate
                                { indexes: [101, 150], amounts: [101, 360] }, // Unhealthy for Sensitive Groups
                                { indexes: [151, 200], amounts: [361, 649] }, // Unhealthy
                                { indexes: [201, 300], amounts: [650, 1249] }, // Very Unhealthy
                                { indexes: [301, 500], amounts: [1250, 2049] }, // Hazardous
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [2050, Number.POSITIVE_INFINITY] }, // Hazardous
                            ],
                        },
                    },
                },
            },
            /**
             * WAQI InstantCast in HJ6332012.
             * Use 24-hour SO2 when > 800, 24-hour PM10 and PM2.5 as 1-hour.
             * 1-hour for others.
             */
            WAQI_InstantCast_CN: {
                weatherKitScale: {
                    name: "HJ6332012",
                    maxIndex: 500,
                },
                categories: {
                    significantIndex: 3, // 轻度污染
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 50] }, // 优
                        { categoryIndex: 2, indexes: [51, 100] }, // 良
                        { categoryIndex: 3, indexes: [101, 150] }, // 轻度污染
                        { categoryIndex: 4, indexes: [151, 200] }, // 中度污染
                        { categoryIndex: 5, indexes: [201, 300] }, // 重度污染
                        { categoryIndex: 6, indexes: [301, Number.POSITIVE_INFINITY] }, // 严重污染
                    ],
                },
                pollutants: {
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 150] },
                            max: { indexes: [401, 500], amounts: [2101, 2620] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 150] },
                                { indexes: [51, 100], amounts: [151, 500] },
                                { indexes: [101, 150], amounts: [501, 650] },
                                { indexes: [151, 200], amounts: [651, 800] },
                                { indexes: [201, 300], amounts: [801, 1600] },
                                { indexes: [301, 400], amounts: [1601, 2100] },
                                { indexes: [401, 500], amounts: [2101, 2620] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [2602, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [401, 500], amounts: [3091, 3840] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 200] },
                                { indexes: [101, 150], amounts: [201, 700] },
                                { indexes: [151, 200], amounts: [701, 1200] },
                                { indexes: [201, 300], amounts: [1201, 2340] },
                                { indexes: [301, 400], amounts: [2341, 3090] },
                                { indexes: [401, 500], amounts: [3091, 3840] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [3841, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    PM10: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [501, 600] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 150] },
                                { indexes: [101, 150], amounts: [151, 250] },
                                { indexes: [151, 200], amounts: [251, 350] },
                                { indexes: [201, 300], amounts: [351, 420] },
                                { indexes: [301, 400], amounts: [421, 500] },
                                { indexes: [401, 500], amounts: [501, 600] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [601, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    CO: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 5000] },
                            max: { indexes: [401, 500], amounts: [120001, 150000] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 5000] },
                                { indexes: [51, 100], amounts: [5001, 10000] },
                                { indexes: [101, 150], amounts: [10001, 35000] },
                                { indexes: [151, 200], amounts: [35001, 60000] },
                                { indexes: [201, 300], amounts: [60001, 90000] },
                                { indexes: [301, 400], amounts: [90001, 120000] },
                                { indexes: [401, 500], amounts: [120001, 150000] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [150001, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 160] },
                            max: { indexes: [401, 500], amounts: [1001, 1200] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 160] },
                                { indexes: [51, 100], amounts: [161, 200] },
                                { indexes: [101, 150], amounts: [201, 300] },
                                { indexes: [151, 200], amounts: [301, 400] },
                                { indexes: [201, 300], amounts: [401, 800] },
                                { indexes: [301, 400], amounts: [801, 1000] },
                                { indexes: [401, 500], amounts: [1001, 1200] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [1201, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    PM2_5: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [401, 500], amounts: [351, 500] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 35] },
                                { indexes: [51, 100], amounts: [36, 75] },
                                { indexes: [101, 150], amounts: [76, 115] },
                                { indexes: [151, 200], amounts: [116, 150] },
                                { indexes: [201, 300], amounts: [151, 250] },
                                { indexes: [301, 400], amounts: [251, 350] },
                                { indexes: [401, 500], amounts: [351, 500] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [501, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                },
            },
            WAQI_InstantCast_CN_25_DRAFT: {
                weatherKitScale: {
                    name: "HJ6332012",
                    maxIndex: 500,
                },
                categories: {
                    significantIndex: 3, // 轻度污染
                    ranges: [
                        { categoryIndex: 1, indexes: [1, 50] }, // 优
                        { categoryIndex: 2, indexes: [51, 100] }, // 良
                        { categoryIndex: 3, indexes: [101, 150] }, // 轻度污染
                        { categoryIndex: 4, indexes: [151, 200] }, // 中度污染
                        { categoryIndex: 5, indexes: [201, 300] }, // 重度污染
                        { categoryIndex: 6, indexes: [301, Number.POSITIVE_INFINITY] }, // 严重污染
                    ],
                },
                pollutants: {
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    SO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 150] },
                            max: { indexes: [200, 200], amounts: [801, Number.POSITIVE_INFINITY] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 150] },
                                { indexes: [51, 100], amounts: [151, 500] },
                                { indexes: [101, 150], amounts: [501, 650] },
                                { indexes: [151, 200], amounts: [651, 800] },
                                // SO2 1小时平均浓度值高于800 μg/m3的，IAQI按照200计。
                                { indexes: [200, 200], amounts: [801, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    NO2: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 100] },
                            max: { indexes: [401, 500], amounts: [3091, 3840] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 100] },
                                { indexes: [51, 100], amounts: [101, 200] },
                                { indexes: [101, 150], amounts: [201, 700] },
                                { indexes: [151, 200], amounts: [701, 1200] },
                                { indexes: [201, 300], amounts: [1201, 2340] },
                                { indexes: [301, 400], amounts: [2341, 3090] },
                                { indexes: [401, 500], amounts: [3091, 3840] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [3841, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    CO: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 5000] },
                            max: { indexes: [401, 500], amounts: [120001, 150000] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 5000] },
                                { indexes: [51, 100], amounts: [5001, 10000] },
                                { indexes: [101, 150], amounts: [10001, 35000] },
                                { indexes: [151, 200], amounts: [35001, 60000] },
                                { indexes: [201, 300], amounts: [60001, 90000] },
                                { indexes: [301, 400], amounts: [90001, 120000] },
                                { indexes: [401, 500], amounts: [120001, 150000] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [150001, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    // SO2、NO2、CO和O3 1小时平均浓度限值仅用于实时报。
                    OZONE: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 160] },
                            max: { indexes: [401, 500], amounts: [1001, 1200] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 160] },
                                { indexes: [51, 100], amounts: [161, 200] },
                                { indexes: [101, 150], amounts: [201, 300] },
                                { indexes: [151, 200], amounts: [301, 400] },
                                { indexes: [201, 300], amounts: [401, 800] },
                                { indexes: [301, 400], amounts: [801, 1000] },
                                { indexes: [401, 500], amounts: [1001, 1200] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [1201, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    PM10: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 50] },
                            max: { indexes: [401, 500], amounts: [501, 600] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 50] },
                                { indexes: [51, 100], amounts: [51, 120] },
                                { indexes: [101, 150], amounts: [121, 250] },
                                { indexes: [151, 200], amounts: [251, 350] },
                                { indexes: [201, 300], amounts: [351, 420] },
                                { indexes: [301, 400], amounts: [421, 500] },
                                { indexes: [401, 500], amounts: [501, 600] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [601, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                    PM2_5: {
                        units: "MICROGRAMS_PER_CUBIC_METER",
                        stpConversionFactor: -1,
                        ranges: {
                            min: { indexes: [0, 50], amounts: [0, 35] },
                            max: { indexes: [401, 500], amounts: [351, 500] },
                            value: [
                                { indexes: [0, 50], amounts: [0, 30] },
                                { indexes: [51, 100], amounts: [31, 60] },
                                { indexes: [101, 150], amounts: [61, 115] },
                                { indexes: [151, 200], amounts: [116, 150] },
                                { indexes: [201, 300], amounts: [151, 250] },
                                { indexes: [301, 400], amounts: [251, 350] },
                                { indexes: [401, 500], amounts: [351, 500] },
                                { indexes: [501, Number.POSITIVE_INFINITY], amounts: [501, Number.POSITIVE_INFINITY] },
                            ],
                        },
                    },
                },
            },
            /**
             * Hong Kong Air Quality Health Index (AQHI).
             * [10.1016/j.atmosenv.2024.120473]{@link https://doi.org/10.1016/j.atmosenv.2024.120473}
             * [AQHI 說明 | 香港環境保護署]{@link https://www.aqhi.gov.hk/tc/what-is-aqhi/faqs.html}
             */
            HK_AQHI: {
                weatherKitScale: {
                    name: "HK.AQHI",
                },
                categories: {
                    significantIndex: 7, // 高 (AQHI 7 及以上)
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 1.87] },
                        { categoryIndex: 2, indexes: [1.88, 3.73] },
                        { categoryIndex: 3, indexes: [3.74, 5.6] },
                        { categoryIndex: 4, indexes: [5.61, 7.46] },
                        { categoryIndex: 5, indexes: [7.47, 9.33] },
                        { categoryIndex: 6, indexes: [9.34, 11.2] },
                        { categoryIndex: 7, indexes: [11.21, 12.81] },
                        { categoryIndex: 8, indexes: [12.82, 14.94] },
                        { categoryIndex: 9, indexes: [14.95, 17.08] },
                        { categoryIndex: 10, indexes: [17.09, 19.21] },
                        { categoryIndex: 11, indexes: [19.22, Number.POSITIVE_INFINITY] },
                    ],
                },
                // β 系数（回归系数），浓度单位 µg/m³
                betas: {
                    NO2: 0.0004462559,
                    SO2: 0.0001393235,
                    O3: 0.0004888034,
                    PM10: 0.0002821751,
                    PM2_5: 0.0002180567,
                },
                // pollutants 仅声明目标单位（均为 µg/m³），供 ConvertUnits 使用
                pollutants: {
                    NO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    SO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    OZONE: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM10: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
            /**
             * Canada Air Quality Health Index (AQHI).
             * [10.1016/j.atmosenv.2024.120473]{@link https://doi.org/10.1016/j.atmosenv.2024.120473}
             */
            CA_AQHI: {
                weatherKitScale: {
                    name: "CA.AQHI",
                },
                categories: {
                    significantIndex: 7, // High Health Risk (AQHI > 7)
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 1.04] },
                        { categoryIndex: 2, indexes: [1.05, 2.08] },
                        { categoryIndex: 3, indexes: [2.09, 3.12] },
                        { categoryIndex: 4, indexes: [3.13, 4.16] },
                        { categoryIndex: 5, indexes: [4.17, 5.2] },
                        { categoryIndex: 6, indexes: [5.21, 6.24] },
                        { categoryIndex: 7, indexes: [6.25, 7.28] },
                        { categoryIndex: 8, indexes: [7.29, 8.32] },
                        { categoryIndex: 9, indexes: [8.33, 9.36] },
                        { categoryIndex: 10, indexes: [9.37, 10.4] },
                        { categoryIndex: 11, indexes: [10.41, Number.POSITIVE_INFINITY] },
                    ],
                },
                // β 系数（回归系数），浓度单位 µg/m³
                betas: {
                    NO2: 0.000871,
                    O3: 0.000537,
                    PM2_5: 0.000487,
                },
                pollutants: {
                    NO2: { units: "PARTS_PER_BILLION", stpConversionFactor: -1 },
                    OZONE: { units: "PARTS_PER_BILLION", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
            /**
             * China Air Quality Health Index (AQHI).
             * [10.1016/j.atmosenv.2024.120473]{@link https://doi.org/10.1016/j.atmosenv.2024.120473}
             */
            CN_DEATH_AQHI: {
                weatherKitScale: {
                    name: "CN.AQHI",
                },
                categories: {
                    significantIndex: 6, // 四级 (AQHI 6 及以上)
                    // Categories in AQHI: 一级：0~1，二级：2~3.5，三级：3.6~5，四级：6~10，五级：11
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 2.004] },
                        { categoryIndex: 2, indexes: [2.005, 4.008] },
                        // 3: 4.009~6.012
                        { categoryIndex: 3, indexes: [4.009, 7.018] },
                        // 4: 6.013~8.016
                        { categoryIndex: 4, indexes: [7.018, 8.016] },
                        { categoryIndex: 5, indexes: [8.017, 10.02] },
                        { categoryIndex: 6, indexes: [10.021, 12.024] },
                        { categoryIndex: 7, indexes: [12.025, 14.028] },
                        { categoryIndex: 8, indexes: [14.029, 16.032] },
                        { categoryIndex: 9, indexes: [16.033, 18.036] },
                        { categoryIndex: 10, indexes: [18.037, 20.04] },
                        { categoryIndex: 11, indexes: [20.041, Number.POSITIVE_INFINITY] },
                    ],
                },
                // β 系数（回归系数），浓度单位 µg/m³
                betas: {
                    NO2: 0.0009,
                    SO2: 0.00059,
                    O3: 0.00024,
                    PM2_5: 0.00022,
                },
                pollutants: {
                    NO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    SO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    OZONE: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
            CN_DEATH_HK_AQHI: {
                weatherKitScale: {
                    name: "CN.AQHI",
                },
                categories: {
                    significantIndex: 6, // 四级 (AQHI 6 及以上)
                    // Categories in AQHI: 一级：0~1，二级：2~3.5，三级：3.6~5，四级：6~10，五级：11
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 2.004] },
                        { categoryIndex: 2, indexes: [2.005, 4.008] },
                        // 3: 4.009~6.012
                        { categoryIndex: 3, indexes: [4.009, 7.018] },
                        // 4: 6.013~8.016
                        { categoryIndex: 4, indexes: [7.018, 8.016] },
                        { categoryIndex: 5, indexes: [8.017, 10.02] },
                        { categoryIndex: 6, indexes: [10.021, 12.024] },
                        { categoryIndex: 7, indexes: [12.025, 14.028] },
                        { categoryIndex: 8, indexes: [14.029, 16.032] },
                        { categoryIndex: 9, indexes: [16.033, 18.036] },
                        { categoryIndex: 10, indexes: [18.037, 20.04] },
                        { categoryIndex: 11, indexes: [20.041, Number.POSITIVE_INFINITY] },
                    ],
                },
                // β 系数（回归系数），浓度单位 µg/m³
                betas: {
                    NO2: 0.0009,
                    SO2: 0.00059,
                    O3: 0.00024,
                    PM10: 0.0002821751,
                    PM2_5: 0.0002180567,
                },
                pollutants: {
                    NO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    SO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    OZONE: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM10: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
            AQHI_Multi_CN: {
                weatherKitScale: {
                    name: "CA.AQHI",
                },
                categories: {
                    significantIndex: 7,
                    // 以 WHO AQG 2021: PM2.5 24h=15, O3=100, NO2=25, SO2=40 对应的风险值校准 AQHI=3。
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 5.8453] },
                        { categoryIndex: 2, indexes: [5.8454, 11.6906] },
                        { categoryIndex: 3, indexes: [11.6907, 17.536] },
                        { categoryIndex: 4, indexes: [17.5361, 23.3812] },
                        { categoryIndex: 5, indexes: [23.3813, 29.2265] },
                        { categoryIndex: 6, indexes: [29.2266, 35.0718] },
                        { categoryIndex: 7, indexes: [35.0719, 40.9171] },
                        { categoryIndex: 8, indexes: [40.9172, 46.7624] },
                        { categoryIndex: 9, indexes: [46.7625, 52.6077] },
                        { categoryIndex: 10, indexes: [52.6078, 58.453] },
                        { categoryIndex: 11, indexes: [58.4531, Number.POSITIVE_INFINITY] },
                    ],
                },
                beta: 0.369991,
                weights: {
                    O3: 0.271273,
                    NO2: 0.390781,
                    PM2_5: 0.120648,
                    SO2: 0.217224,
                },
                pollutants: {
                    NO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    SO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    OZONE: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
            AQHI_Multi_CN_HK: {
                weatherKitScale: {
                    name: "CA.AQHI",
                },
                categories: {
                    significantIndex: 7,
                    // 以 WHO AQG 2021: PM2.5 24h=15, O3=100, NO2=25, SO2=40 对应的风险值校准 AQHI=3。
                    ranges: [
                        { categoryIndex: 1, indexes: [0, 5.8453] },
                        { categoryIndex: 2, indexes: [5.8454, 11.6906] },
                        { categoryIndex: 3, indexes: [11.6907, 17.536] },
                        { categoryIndex: 4, indexes: [17.5361, 23.3812] },
                        { categoryIndex: 5, indexes: [23.3813, 29.2265] },
                        { categoryIndex: 6, indexes: [29.2266, 35.0718] },
                        { categoryIndex: 7, indexes: [35.0719, 40.9171] },
                        { categoryIndex: 8, indexes: [40.9172, 46.7624] },
                        { categoryIndex: 9, indexes: [46.7625, 52.6077] },
                        { categoryIndex: 10, indexes: [52.6078, 58.453] },
                        { categoryIndex: 11, indexes: [58.4531, Number.POSITIVE_INFINITY] },
                    ],
                },
                beta: 0.369991,
                weights: {
                    O3: 0.271273,
                    NO2: 0.390781,
                    // Risk from HK AQHI: HK_AQHI_RR(PM10) / HK_AQHI_RR(PM2.5) * AQHI_MULTI_CN_RR(PM2.5)
                    PM10: 0.156123,
                    PM2_5: 0.120648,
                    SO2: 0.217224,
                },
                pollutants: {
                    NO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    SO2: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    OZONE: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM10: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                    PM2_5: { units: "MICROGRAMS_PER_CUBIC_METER", stpConversionFactor: -1 },
                },
            },
        },
        Pollutants: {
            co: "CO",
            no: "NO",
            no2: "NO2",
            so2: "SO2",
            o3: "OZONE",
            nox: "NOX",
            pm25: "PM2_5",
            pm10: "PM10",
            other: "NOT_AVAILABLE",
        },
        CompareCategoryIndexes: {
            BETTER: "BETTER",
            SAME: "SAME",
            UNKNOWN: "UNKNOWN",
            WORSE: "WORSE",
        },
        Units: {
            WeatherKit: {
                ugm3: "MICROGRAMS_PER_CUBIC_METER",
                mgm3: "MILLIGRAMS_PER_CUBIC_METER",
                ppb: "PARTS_PER_BILLION",
                ppm: "PARTS_PER_MILLION",
            },
            Friendly: {
                MICROGRAMS_PER_CUBIC_METER: "μg/m3",
                MILLIGRAMS_PER_CUBIC_METER: "mg/m3",
                PARTS_PER_BILLION: "ppb",
                PARTS_PER_MILLION: "ppm",
            },
        },
        /**
         * Standard Conditions for Temperature and Pressure
         * [Ozone AQI: Using concentrations in milligrams or ppb?]{@link https://aqicn.org/faq/2015-09-06/ozone-aqi-using-concentrations-in-milligrams-or-ppb/}
         * [Understanding Units of Measurement - Terrie K. Boguski, P.E. (CHSR)]{@link https://cfpub.epa.gov/ncer_abstracts/index.cfm/fuseaction/display.files/fileid/14285}
         *
         * (amount * 12.187 * molecularWeight) / (temperatureInCelsius + 273.15)
         *
         * - 12.187 is the inverse of gas constant.
         * - 273.15 is the 0 celsius in kelvin.
         * - temperatureInCelsius is 25 in US, 20 in EU.
         */
        STP_ConversionFactors: {
            US: {
                OZONE: 1.96189649169881, // 47.997 g/mol
                SO2: 2.618396263625692, // 64.058 g/mol
                NO2: 1.880472698306222, // 46.005 g/mol
                CO: 1.14491990608754, // 28.01 g/mol
                C6H6: 3.192940861982224, // 78.114 g/mol
                NH3: 0.696148908267651, // 17.031 g/mol
                NO: 1.226507201073285, // 30.006 g/mol
            },
            EU: {
                OZONE: 1.995358823128092, // 47.997 g/mol
                SO2: 2.663055930411053, // 64.058 g/mol
                NO2: 1.912546256182842, // 46.005 g/mol
                CO: 1.164447791233157, // 28.01 g/mol
                C6H6: 3.247400027289784, // 78.114 g/mol
                NH3: 0.708022503837626, // 17.031 g/mol
                NO: 1.247426648473478, // 30.006 g/mol
            },
        },
    };

    static ConvertUnit(amount, from, to, fromStpConversionFactor = -1, toStpConversionFactor = -1) {
        Console.info("☑️ ConvertUnit");
        const friendlyUnits = AirQuality.Config.Units.Friendly;
        Console.info(`Convert ${amount} from ${friendlyUnits[from]} with ${fromStpConversionFactor} to ${friendlyUnits[to]} with ${toStpConversionFactor}`);
        if (amount < 0) {
            Console.error("ConvertUnit", `Amount ${amount} < 0`);
            return -1;
        }

        const numAmount = Number(amount.toFixed(15));

        const { ugm3, mgm3, ppb, ppm } = AirQuality.Config.Units.WeatherKit;
        const ppx = [ppb, ppm];
        const units = [...ppx, ugm3, mgm3];
        if (!units.includes(from) || !units.includes(to)) {
            Console.error("ConvertUnit", "不支持的单位", `from: ${from}`, `to: ${to}`);
            return -1;
        }

        const isPpxFrom = ppx.includes(from);
        const isPpxTo = ppx.includes(to);
        const isBothPpx = isPpxFrom && isPpxTo;
        if (isBothPpx && fromStpConversionFactor !== toStpConversionFactor) {
            if (fromStpConversionFactor <= 0 || toStpConversionFactor <= 0) {
                Console.error("ConvertUnit", "无效的STP conversion factor", `fromStpConversionFactor: ${fromStpConversionFactor}`, `toStpConversionFactor: ${toStpConversionFactor}`);
                return -1;
            }

            const intermediate = AirQuality.ConvertUnit(numAmount, from, ugm3, fromStpConversionFactor);
            return AirQuality.ConvertUnit(intermediate, ugm3, to, -1, toStpConversionFactor);
        }

        if (!isBothPpx && isPpxFrom && fromStpConversionFactor <= 0) {
            Console.error("ConvertUnit", `fromStpConversionFactor ${fromStpConversionFactor} <= 0`);
            return -1;
        }

        if (!isBothPpx && isPpxTo && toStpConversionFactor <= 0) {
            Console.error("ConvertUnit", `toStpConversionFactor ${toStpConversionFactor} <= 0`);
            return -1;
        }

        const { multiply, divide } = SimplePrecisionMath;
        switch (from) {
            case ppm:
                switch (to) {
                    case ppm:
                        Console.info("✅ ConvertUnit");
                        return numAmount;
                    case ppb:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, 1000);
                    case mgm3:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, fromStpConversionFactor);
                    case ugm3: {
                        const inPpb = AirQuality.ConvertUnit(numAmount, from, ppb);
                        Console.info("✅ ConvertUnit");
                        return multiply(inPpb, fromStpConversionFactor);
                    }
                    default:
                        return -1;
                }
            case ppb:
                switch (to) {
                    case ppb:
                        Console.info("✅ ConvertUnit");
                        return numAmount;
                    case ppm:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, 0.001);
                    case mgm3: {
                        const inPpm = AirQuality.ConvertUnit(numAmount, from, ppm);
                        Console.info("✅ ConvertUnit");
                        return multiply(inPpm, fromStpConversionFactor);
                    }
                    case ugm3:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, fromStpConversionFactor);
                    default:
                        return -1;
                }
            case mgm3:
                switch (to) {
                    case mgm3:
                        Console.info("✅ ConvertUnit");
                        return numAmount;
                    case ugm3:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, 1000);
                    case ppm:
                        Console.info("✅ ConvertUnit");
                        return divide(numAmount, toStpConversionFactor);
                    case ppb: {
                        const inUgM3 = AirQuality.ConvertUnit(numAmount, from, ugm3);
                        Console.info("✅ ConvertUnit");
                        return divide(inUgM3, toStpConversionFactor);
                    }
                    default:
                        return -1;
                }
            case ugm3:
                switch (to) {
                    case ugm3:
                        Console.info("✅ ConvertUnit");
                        return numAmount;
                    case mgm3:
                        Console.info("✅ ConvertUnit");
                        return multiply(numAmount, 0.001);
                    case ppm: {
                        const inMgM3 = AirQuality.ConvertUnit(numAmount, from, mgm3);
                        Console.info("✅ ConvertUnit");
                        return divide(inMgM3, toStpConversionFactor);
                    }
                    case ppb:
                        Console.info("✅ ConvertUnit");
                        return divide(numAmount, toStpConversionFactor);
                    default:
                        return -1;
                }
            default:
                return -1;
        }
    }
}

/**
 * 根据数据源名称返回对应版本的标志；Apple、WeatherKit、空值及未知来源不补标志。
 * Return the versioned logo for a provider; Apple, WeatherKit, empty, and unknown providers do not receive a logo.
 * @param {string | null | undefined} providerName - 数据源名称。
 * Provider name.
 * @param {string} [version="v2"] - 标志资源版本。
 * Logo asset version.
 * @returns {string | undefined} 匹配的数据源标志地址。
 * Matched provider logo URL.
 */
function providerNameToLogo(providerName, version = "v2") {
    Console.info("☑️ providerNameToLogo", `providerName: ${providerName}`, `version: ${version}`);
    const normalizedProviderName = providerName?.split("\n")?.[0]?.trim();
    if (!normalizedProviderName || ["apple", "apple weather", "weatherkit"].includes(normalizedProviderName.toLowerCase())) {
        Console.info("✅ providerNameToLogo");
        return;
    }
    let providerLogo;
    switch (normalizedProviderName) {
        case "WAQI":
        case "World Air Quality Index Project":
            switch (version) {
                case "v1":
                    providerLogo = "https://waqi.info/images/logo.png";
                    break;
                case "v2":
                case "v3":
                    providerLogo = `https://raw.githubusercontent.com/NSRingo/WeatherKit/main/images/icon/${version}/WAQI.png`;
                    break;
            }
            break;
        case "ColofulClouds":
        case "彩云天气":
            providerLogo = `https://raw.githubusercontent.com/NSRingo/WeatherKit/main/images/icon/${version}/ColorfulClouds.png`;
            break;
        case "气象在线":
        case "WeatherOL":
            providerLogo = `https://raw.githubusercontent.com/NSRingo/WeatherKit/main/images/icon/${version}/WeatherOL.png`;
            break;
        case "QWeather":
        case "和风天气":
            providerLogo = `https://weatherkit.apple.com/assets/${version}/QWeather.png`;
            break;
        case "The Weather Channel":
            providerLogo = `https://weatherkit.apple.com/assets/${version}/TWC.png`;
            break;
        case "BreezoMeter":
            providerLogo = `https://weatherkit.apple.com/assets/${version}/BreezoMeter.png`;
            break;
    }
    Console.info("✅ providerNameToLogo");
    return providerLogo;
}

const t=new Int32Array(2);var e,i,s,n,a,o,r,b;new Float32Array(t.buffer),new Float64Array(t.buffer),new Uint16Array(new Uint8Array([1,0]).buffer)[0],function(t){t[t.UTF8_BYTES=1]="UTF8_BYTES",t[t.UTF16_STRING=2]="UTF16_STRING";}(e||(e={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.MUCH_WORSE=1]="MUCH_WORSE",t[t.WORSE=2]="WORSE",t[t.SAME=3]="SAME",t[t.BETTER=4]="BETTER",t[t.MUCH_BETTER=5]="MUCH_BETTER";}(i||(i={}));class d{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsMetadata(t,e){return (e||new d).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsMetadata(t,e){return t.setPosition(t.position()+4),(e||new d).__init(t.readInt32(t.position())+t.position(),t)}attributionUrl(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}expireTime(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}language(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.__string(this.bb_pos+e,t):null}latitude(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}longitude(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}providerLogo(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}providerName(t){const e=this.bb.__offset(this.bb_pos,16);return e?this.bb.__string(this.bb_pos+e,t):null}readTime(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint32(this.bb_pos+t):0}reportedTime(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readUint32(this.bb_pos+t):null}temporarilyUnavailable(){const t=this.bb.__offset(this.bb_pos,22);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}sourceType(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readUint8(this.bb_pos+t):0}static startMetadata(t){t.startObject(11);}static addAttributionUrl(t,e){t.addFieldOffset(0,e,0);}static addExpireTime(t,e){t.addFieldInt32(1,e,0);}static addLanguage(t,e){t.addFieldOffset(2,e,0);}static addLatitude(t,e){t.addFieldFloat32(3,e,0);}static addLongitude(t,e){t.addFieldFloat32(4,e,0);}static addProviderLogo(t,e){t.addFieldOffset(5,e,0);}static addProviderName(t,e){t.addFieldOffset(6,e,0);}static addReadTime(t,e){t.addFieldInt32(7,e,0);}static addReportedTime(t,e){t.addFieldInt32(8,e,null);}static addTemporarilyUnavailable(t,e){t.addFieldInt8(9,+e,0);}static addSourceType(t,e){t.addFieldInt8(10,e,0);}static endMetadata(t){return t.endObject()}static createMetadata(t,e,i,s,n,a,o,r,b,_,c,h){return d.startMetadata(t),d.addAttributionUrl(t,e),d.addExpireTime(t,i),d.addLanguage(t,s),d.addLatitude(t,n),d.addLongitude(t,a),d.addProviderLogo(t,o),d.addProviderName(t,r),d.addReadTime(t,b),null!==_&&d.addReportedTime(t,_),d.addTemporarilyUnavailable(t,c),d.addSourceType(t,h),d.endMetadata(t)}}class _{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPollutant(t,e){return (e||new _).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPollutant(t,e){return t.setPosition(t.position()+4),(e||new _).__init(t.readInt32(t.position())+t.position(),t)}pollutantType(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}amount(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}units(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}static startPollutant(t){t.startObject(3);}static addPollutantType(t,e){t.addFieldInt8(0,e,0);}static addAmount(t,e){t.addFieldFloat32(1,e,0);}static addUnits(t,e){t.addFieldInt8(2,e,0);}static endPollutant(t){return t.endObject()}static createPollutant(t,e,i,s){return _.startPollutant(t),_.addPollutantType(t,e),_.addAmount(t,i),_.addUnits(t,s),_.endPollutant(t)}}class c{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsAirQuality(t,e){return (e||new c).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsAirQuality(t,e){return t.setPosition(t.position()+4),(e||new c).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}categoryIndex(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint8(this.bb_pos+t):0}index(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint16(this.bb_pos+t):0}isSignificant(){const t=this.bb.__offset(this.bb_pos,10);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}pollutants(t,e){const i=this.bb.__offset(this.bb_pos,12);return i?(e||new _).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}pollutantsLength(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.__vector_len(this.bb_pos+t):0}previousDayComparison(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):i.UNKNOWN}primaryPollutant(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):0}scale(t){const e=this.bb.__offset(this.bb_pos,18);return e?this.bb.__string(this.bb_pos+e,t):null}static startAirQuality(t){t.startObject(8);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addCategoryIndex(t,e){t.addFieldInt8(1,e,0);}static addIndex(t,e){t.addFieldInt16(2,e,0);}static addIsSignificant(t,e){t.addFieldInt8(3,+e,0);}static addPollutants(t,e){t.addFieldOffset(4,e,0);}static createPollutantsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPollutantsVector(t,e){t.startVector(4,e,4);}static addPreviousDayComparison(t,e){t.addFieldInt8(5,e,i.UNKNOWN);}static addPrimaryPollutant(t,e){t.addFieldInt8(6,e,0);}static addScale(t,e){t.addFieldOffset(7,e,0);}static endAirQuality(t){return t.endObject()}static createAirQuality(t,e,i,s,n,a,o,r,b){return c.startAirQuality(t),c.addMetadata(t,e),c.addCategoryIndex(t,i),c.addIndex(t,s),c.addIsSignificant(t,n),c.addPollutants(t,a),c.addPreviousDayComparison(t,o),c.addPrimaryPollutant(t,r),c.addScale(t,b),c.endAirQuality(t)}}class h{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsCallToAction(t,e){return (e||new h).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsCallToAction(t,e){return t.setPosition(t.position()+4),(e||new h).__init(t.readInt32(t.position())+t.position(),t)}label(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}url(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}static startCallToAction(t){t.startObject(2);}static addLabel(t,e){t.addFieldOffset(0,e,0);}static addUrl(t,e){t.addFieldOffset(1,e,0);}static endCallToAction(t){return t.endObject()}static createCallToAction(t,e,i){return h.startCallToAction(t),h.addLabel(t,e),h.addUrl(t,i),h.endCallToAction(t)}}class p{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsUUID(t,e){return (e||new p).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsUUID(t,e){return t.setPosition(t.position()+4),(e||new p).__init(t.readInt32(t.position())+t.position(),t)}bytes(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):0}bytesLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}bytesArray(){const t=this.bb.__offset(this.bb_pos,4);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}static startUUID(t){t.startObject(1);}static addBytes(t,e){t.addFieldOffset(0,e,0);}static createBytesVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startBytesVector(t,e){t.startVector(1,e,1);}static endUUID(t){return t.endObject()}static createUUID(t,e){return p.startUUID(t),p.addBytes(t,e),p.endUUID(t)}}class l{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsArticle(t,e){return (e||new l).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsArticle(t,e){return t.setPosition(t.position()+4),(e||new l).__init(t.readInt32(t.position())+t.position(),t)}id(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}supportedStorefronts(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}supportedStorefrontsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}alertIds(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new p).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}alertIdsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}phenomena(t,e){const i=this.bb.__offset(this.bb_pos,10);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}phenomenaLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}headlineOverride(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.__string(this.bb_pos+e,t):null}locale(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}cta(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new h).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startArticle(t){t.startObject(7);}static addId(t,e){t.addFieldOffset(0,e,0);}static addSupportedStorefronts(t,e){t.addFieldOffset(1,e,0);}static createSupportedStorefrontsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSupportedStorefrontsVector(t,e){t.startVector(4,e,4);}static addAlertIds(t,e){t.addFieldOffset(2,e,0);}static createAlertIdsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startAlertIdsVector(t,e){t.startVector(4,e,4);}static addPhenomena(t,e){t.addFieldOffset(3,e,0);}static createPhenomenaVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPhenomenaVector(t,e){t.startVector(4,e,4);}static addHeadlineOverride(t,e){t.addFieldOffset(4,e,0);}static addLocale(t,e){t.addFieldOffset(5,e,0);}static addCta(t,e){t.addFieldOffset(6,e,0);}static endArticle(t){return t.endObject()}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.OBSERVED=1]="OBSERVED",t[t.LIKELY=2]="LIKELY",t[t.POSSIBLE=3]="POSSIBLE",t[t.UNLIKELY=4]="UNLIKELY";}(s||(s={}));class u{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsParameter(t,e){return (e||new u).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsParameter(t,e){return t.setPosition(t.position()+4),(e||new u).__init(t.readInt32(t.position())+t.position(),t)}type(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}date(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}static startParameter(t){t.startObject(2);}static addType(t,e){t.addFieldInt8(0,e,0);}static addDate(t,e){t.addFieldInt32(1,e,0);}static endParameter(t){return t.endObject()}static createParameter(t,e,i){return u.startParameter(t),u.addType(t,e),u.addDate(t,i),u.endParameter(t)}}class f{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsCondition(t,e){return (e||new f).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsCondition(t,e){return t.setPosition(t.position()+4),(e||new f).__init(t.readInt32(t.position())+t.position(),t)}startTime(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):null}forecastToken(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}beginCondition(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint8(this.bb_pos+t):0}endCondition(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint8(this.bb_pos+t):0}parameters(t,e){const i=this.bb.__offset(this.bb_pos,14);return i?(e||new u).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}parametersLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}static startCondition(t){t.startObject(6);}static addStartTime(t,e){t.addFieldInt32(0,e,0);}static addEndTime(t,e){t.addFieldInt32(1,e,null);}static addForecastToken(t,e){t.addFieldInt8(2,e,0);}static addBeginCondition(t,e){t.addFieldInt8(3,e,0);}static addEndCondition(t,e){t.addFieldInt8(4,e,0);}static addParameters(t,e){t.addFieldOffset(5,e,0);}static createParametersVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startParametersVector(t,e){t.startVector(4,e,4);}static endCondition(t){return t.endObject()}static createCondition(t,e,i,s,n,a,o){return f.startCondition(t),f.addStartTime(t,e),null!==i&&f.addEndTime(t,i),f.addForecastToken(t,s),f.addBeginCondition(t,n),f.addEndCondition(t,a),f.addParameters(t,o),f.endCondition(t)}}class m{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDaySummary(t,e){return (e||new m).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDaySummary(t,e){return t.setPosition(t.position()+4),(e||new m).__init(t.readInt32(t.position())+t.position(),t)}date(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}temperatureMin(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMax(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmount(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}static startDaySummary(t){t.startObject(5);}static addDate(t,e){t.addFieldInt32(0,e,0);}static addTemperatureMin(t,e){t.addFieldFloat32(1,e,0);}static addTemperatureMax(t,e){t.addFieldFloat32(2,e,0);}static addPrecipitationAmount(t,e){t.addFieldFloat32(3,e,0);}static addSnowfallAmount(t,e){t.addFieldFloat32(4,e,0);}static endDaySummary(t){return t.endObject()}static createDaySummary(t,e,i,s,n,a){return m.startDaySummary(t),m.addDate(t,e),m.addTemperatureMin(t,i),m.addTemperatureMax(t,s),m.addPrecipitationAmount(t,n),m.addSnowfallAmount(t,a),m.endDaySummary(t)}}class y{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDailySummary(t,e){return (e||new y).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDailySummary(t,e){return t.setPosition(t.position()+4),(e||new y).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}startDate(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}endDate(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}days(t,e){const i=this.bb.__offset(this.bb_pos,10);return i?(e||new m).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}daysLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}static startDailySummary(t){t.startObject(4);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addStartDate(t,e){t.addFieldInt32(1,e,0);}static addEndDate(t,e){t.addFieldInt32(2,e,0);}static addDays(t,e){t.addFieldOffset(3,e,0);}static createDaysVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startDaysVector(t,e){t.startVector(4,e,4);}static endDailySummary(t){return t.endObject()}static createDailySummary(t,e,i,s,n){return y.startDailySummary(t),y.addMetadata(t,e),y.addStartDate(t,i),y.addEndDate(t,s),y.addDays(t,n),y.endDailySummary(t)}}class I{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDataNotice(t,e){return (e||new I).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDataNotice(t,e){return t.setPosition(t.position()+4),(e||new I).__init(t.readInt32(t.position())+t.position(),t)}title(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}subtitle(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}symbolName(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.__string(this.bb_pos+e,t):null}learnMoreUrl(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.__string(this.bb_pos+e,t):null}noticeId(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.__string(this.bb_pos+e,t):null}static startDataNotice(t){t.startObject(5);}static addTitle(t,e){t.addFieldOffset(0,e,0);}static addSubtitle(t,e){t.addFieldOffset(1,e,0);}static addSymbolName(t,e){t.addFieldOffset(2,e,0);}static addLearnMoreUrl(t,e){t.addFieldOffset(3,e,0);}static addNoticeId(t,e){t.addFieldOffset(4,e,0);}static endDataNotice(t){return t.endObject()}static createDataNotice(t,e,i,s,n,a){return I.startDataNotice(t),I.addTitle(t,e),I.addSubtitle(t,i),I.addSymbolName(t,s),I.addLearnMoreUrl(t,n),I.addNoticeId(t,a),I.endDataNotice(t)}}class T{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsEventText(t,e){return (e||new T).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsEventText(t,e){return t.setPosition(t.position()+4),(e||new T).__init(t.readInt32(t.position())+t.position(),t)}language(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}message(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}static startEventText(t){t.startObject(2);}static addLanguage(t,e){t.addFieldOffset(0,e,0);}static addMessage(t,e){t.addFieldOffset(1,e,0);}static endEventText(t){return t.endObject()}static createEventText(t,e,i){return T.startEventText(t),T.addLanguage(t,e),T.addMessage(t,i),T.endEventText(t)}}class E{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastMinute(t,e){return (e||new E).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastMinute(t,e){return t.setPosition(t.position()+4),(e||new E).__init(t.readInt32(t.position())+t.position(),t)}startTime(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}precipitationChance(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}static startForecastMinute(t){t.startObject(4);}static addStartTime(t,e){t.addFieldInt32(0,e,0);}static addPrecipitationChance(t,e){t.addFieldInt8(1,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(2,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(3,e,0);}static endForecastMinute(t){return t.endObject()}static createForecastMinute(t,e,i,s,n){return E.startForecastMinute(t),E.addStartTime(t,e),E.addPrecipitationChance(t,i),E.addPrecipitationIntensity(t,s),E.addPerceivedPrecipitationIntensity(t,n),E.endForecastMinute(t)}}class S{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastSummaryStatement(t,e){return (e||new S).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastSummaryStatement(t,e){return t.setPosition(t.position()+4),(e||new S).__init(t.readInt32(t.position())+t.position(),t)}statementText(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}conditions(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):0}conditionsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionsArray(){const t=this.bb.__offset(this.bb_pos,6);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}symbolNames(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}symbolNamesLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startForecastSummaryStatement(t){t.startObject(3);}static addStatementText(t,e){t.addFieldOffset(0,e,0);}static addConditions(t,e){t.addFieldOffset(1,e,0);}static createConditionsVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionsVector(t,e){t.startVector(1,e,1);}static addSymbolNames(t,e){t.addFieldOffset(2,e,0);}static createSymbolNamesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSymbolNamesVector(t,e){t.startVector(4,e,4);}static endForecastSummaryStatement(t){return t.endObject()}static createForecastSummaryStatement(t,e,i,s){return S.startForecastSummaryStatement(t),S.addStatementText(t,e),S.addConditions(t,i),S.addSymbolNames(t,s),S.endForecastSummaryStatement(t)}}class A{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastSummary(t,e){return (e||new A).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastSummary(t,e){return t.setPosition(t.position()+4),(e||new A).__init(t.readInt32(t.position())+t.position(),t)}createdAt(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}statements(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new S).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}statementsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startForecastSummary(t){t.startObject(2);}static addCreatedAt(t,e){t.addFieldInt32(0,e,0);}static addStatements(t,e){t.addFieldOffset(1,e,0);}static createStatementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startStatementsVector(t,e){t.startVector(4,e,4);}static endForecastSummary(t){return t.endObject()}static createForecastSummary(t,e,i){return A.startForecastSummary(t),A.addCreatedAt(t,e),A.addStatements(t,i),A.endForecastSummary(t)}}!function(t){t[t.CONDITONS_OUTLOOK=0]="CONDITONS_OUTLOOK",t[t.OUTDOOR_SAFETY=1]="OUTDOOR_SAFETY";}(n||(n={}));class O{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHistoricalComparison(t,e){return (e||new O).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHistoricalComparison(t,e){return t.setPosition(t.position()+4),(e||new O).__init(t.readInt32(t.position())+t.position(),t)}condition(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}currentValue(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}baselineValue(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}deviation(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint8(this.bb_pos+t):0}baselineType(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint8(this.bb_pos+t):0}baselineStartDate(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint32(this.bb_pos+t):0}static startHistoricalComparison(t){t.startObject(6);}static addCondition(t,e){t.addFieldInt8(0,e,0);}static addCurrentValue(t,e){t.addFieldFloat32(1,e,0);}static addBaselineValue(t,e){t.addFieldFloat32(2,e,0);}static addDeviation(t,e){t.addFieldInt8(3,e,0);}static addBaselineType(t,e){t.addFieldInt8(4,e,0);}static addBaselineStartDate(t,e){t.addFieldInt32(5,e,0);}static endHistoricalComparison(t){return t.endObject()}static createHistoricalComparison(t,e,i,s,n,a,o){return O.startHistoricalComparison(t),O.addCondition(t,e),O.addCurrentValue(t,i),O.addBaselineValue(t,s),O.addDeviation(t,n),O.addBaselineType(t,a),O.addBaselineStartDate(t,o),O.endHistoricalComparison(t)}}class R{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHistoricalComparisons(t,e){return (e||new R).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHistoricalComparisons(t,e){return t.setPosition(t.position()+4),(e||new R).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}comparisons(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new O).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}comparisonsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startHistoricalComparisons(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addComparisons(t,e){t.addFieldOffset(1,e,0);}static createComparisonsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startComparisonsVector(t,e){t.startVector(4,e,4);}static endHistoricalComparisons(t){return t.endObject()}static createHistoricalComparisons(t,e,i){return R.startHistoricalComparisons(t),R.addMetadata(t,e),R.addComparisons(t,i),R.endHistoricalComparisons(t)}}class F{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsSwell(t,e){return (e||new F).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsSwell(t,e){return t.setPosition(t.position()+4),(e||new F).__init(t.readInt32(t.position())+t.position(),t)}height(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}direction(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}timeIntervalSeconds(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}static startSwell(t){t.startObject(3);}static addHeight(t,e){t.addFieldFloat32(0,e,0);}static addDirection(t,e){t.addFieldFloat32(1,e,0);}static addTimeIntervalSeconds(t,e){t.addFieldInt8(2,e,0);}static endSwell(t){return t.endObject()}static createSwell(t,e,i,s){return F.startSwell(t),F.addHeight(t,e),F.addDirection(t,i),F.addTimeIntervalSeconds(t,s),F.endSwell(t)}}class N{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourMarineConditions(t,e){return (e||new N).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourMarineConditions(t,e){return t.setPosition(t.position()+4),(e||new N).__init(t.readInt32(t.position())+t.position(),t)}date(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}primarySwell(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new F).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}waterTemperature(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}static startHourMarineConditions(t){t.startObject(3);}static addDate(t,e){t.addFieldInt32(0,e,0);}static addPrimarySwell(t,e){t.addFieldOffset(1,e,0);}static addWaterTemperature(t,e){t.addFieldFloat32(2,e,0);}static endHourMarineConditions(t){return t.endObject()}}class P{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsQuantiles(t,e){return (e||new P).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsQuantiles(t,e){return t.setPosition(t.position()+4),(e||new P).__init(t.readInt32(t.position())+t.position(),t)}p10(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}p50(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}p90(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}static startQuantiles(t){t.startObject(3);}static addP10(t,e){t.addFieldFloat32(0,e,0);}static addP50(t,e){t.addFieldFloat32(1,e,0);}static addP90(t,e){t.addFieldFloat32(2,e,0);}static endQuantiles(t){return t.endObject()}static createQuantiles(t,e,i,s){return P.startQuantiles(t),P.addP10(t,e),P.addP50(t,i),P.addP90(t,s),P.endQuantiles(t)}}class g{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourOfYearWeatherStatistics(t,e){return (e||new g).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourOfYearWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new g).__init(t.readInt32(t.position())+t.position(),t)}hourOfYear(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readInt16(this.bb_pos+t):0}temperature(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new P).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startHourOfYearWeatherStatistics(t){t.startObject(2);}static addHourOfYear(t,e){t.addFieldInt16(0,e,0);}static addTemperature(t,e){t.addFieldOffset(1,e,0);}static endHourOfYearWeatherStatistics(t){return t.endObject()}}class C{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourTide(t,e){return (e||new C).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourTide(t,e){return t.setPosition(t.position()+4),(e||new C).__init(t.readInt32(t.position())+t.position(),t)}date(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}height(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}static startHourTide(t){t.startObject(2);}static addDate(t,e){t.addFieldInt32(0,e,0);}static addHeight(t,e){t.addFieldFloat32(1,e,0);}static endHourTide(t){return t.endObject()}static createHourTide(t,e,i){return C.startHourTide(t),C.addDate(t,e),C.addHeight(t,i),C.endHourTide(t)}}class v{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsLocation(t,e){return (e||new v).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsLocation(t,e){return t.setPosition(t.position()+4),(e||new v).__init(t.readInt32(t.position())+t.position(),t)}latitude(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}longitude(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}static startLocation(t){t.startObject(2);}static addLatitude(t,e){t.addFieldFloat32(0,e,0);}static addLongitude(t,e){t.addFieldFloat32(1,e,0);}static endLocation(t){return t.endObject()}static createLocation(t,e,i){return v.startLocation(t),v.addLatitude(t,e),v.addLongitude(t,i),v.endLocation(t)}}class U{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourlyMarineConditions(t,e){return (e||new U).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourlyMarineConditions(t,e){return t.setPosition(t.position()+4),(e||new U).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}hours(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new N).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}hoursLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}closestWaterLocation(t){const e=this.bb.__offset(this.bb_pos,8);return e?(t||new v).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startHourlyMarineConditions(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addHours(t,e){t.addFieldOffset(1,e,0);}static createHoursVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startHoursVector(t,e){t.startVector(4,e,4);}static addClosestWaterLocation(t,e){t.addFieldOffset(2,e,0);}static endHourlyMarineConditions(t){return t.endObject()}}class D{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourlyWeatherStatistics(t,e){return (e||new D).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourlyWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new D).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}baselineStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}hours(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new g).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}hoursLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startHourlyWeatherStatistics(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addBaselineStart(t,e){t.addFieldInt32(1,e,0);}static addHours(t,e){t.addFieldOffset(2,e,0);}static createHoursVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startHoursVector(t,e){t.startVector(4,e,4);}static endHourlyWeatherStatistics(t){return t.endObject()}static createHourlyWeatherStatistics(t,e,i,s){return D.startHourlyWeatherStatistics(t),D.addMetadata(t,e),D.addBaselineStart(t,i),D.addHours(t,s),D.endHourlyWeatherStatistics(t)}}class L{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsLocationInfo(t,e){return (e||new L).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsLocationInfo(t,e){return t.setPosition(t.position()+4),(e||new L).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}preciseName(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}countryCode(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.__string(this.bb_pos+e,t):null}timeZone(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.__string(this.bb_pos+e,t):null}primaryName(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.__string(this.bb_pos+e,t):null}secondaryName(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}static startLocationInfo(t){t.startObject(6);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addPreciseName(t,e){t.addFieldOffset(1,e,0);}static addCountryCode(t,e){t.addFieldOffset(2,e,0);}static addTimeZone(t,e){t.addFieldOffset(3,e,0);}static addPrimaryName(t,e){t.addFieldOffset(4,e,0);}static addSecondaryName(t,e){t.addFieldOffset(5,e,0);}static endLocationInfo(t){return t.endObject()}static createLocationInfo(t,e,i,s,n,a,o){return L.startLocationInfo(t),L.addMetadata(t,e),L.addPreciseName(t,i),L.addCountryCode(t,s),L.addTimeZone(t,n),L.addPrimaryName(t,a),L.addSecondaryName(t,o),L.endLocationInfo(t)}}class M{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsRange(t,e){return (e||new M).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsRange(t,e){return t.setPosition(t.position()+4),(e||new M).__init(t.readInt32(t.position())+t.position(),t)}min(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}max(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}static startRange(t){t.startObject(2);}static addMin(t,e){t.addFieldFloat32(0,e,0);}static addMax(t,e){t.addFieldFloat32(1,e,0);}static endRange(t){return t.endObject()}static createRange(t,e,i){return M.startRange(t),M.addMin(t,e),M.addMax(t,i),M.endRange(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.EXTREME=1]="EXTREME",t[t.SEVERE=2]="SEVERE",t[t.MODERATE=3]="MODERATE",t[t.MINOR=4]="MINOR";}(a||(a={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.WATCH=1]="WATCH",t[t.BULLETIN=2]="BULLETIN",t[t.EMERGENCY=3]="EMERGENCY",t[t.EXTREME=4]="EXTREME",t[t.FORECAST=5]="FORECAST",t[t.LOCAL_ALERTS=6]="LOCAL_ALERTS",t[t.MESSAGE=7]="MESSAGE",t[t.OUTLOOK=8]="OUTLOOK",t[t.REPORT=9]="REPORT",t[t.STATEMENT=10]="STATEMENT",t[t.WARNING=11]="WARNING",t[t.ADVISORY=12]="ADVISORY";}(o||(o={}));class W{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsTideEvent(t,e){return (e||new W).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsTideEvent(t,e){return t.setPosition(t.position()+4),(e||new W).__init(t.readInt32(t.position())+t.position(),t)}date(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}height(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}eventType(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}static startTideEvent(t){t.startObject(3);}static addDate(t,e){t.addFieldInt32(0,e,0);}static addHeight(t,e){t.addFieldFloat32(1,e,0);}static addEventType(t,e){t.addFieldInt8(2,e,0);}static endTideEvent(t){return t.endObject()}static createTideEvent(t,e,i,s){return W.startTideEvent(t),W.addDate(t,e),W.addHeight(t,i),W.addEventType(t,s),W.endTideEvent(t)}}class w{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsTideEvents(t,e){return (e||new w).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsTideEvents(t,e){return t.setPosition(t.position()+4),(e||new w).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}events(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new W).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}eventsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}hours(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new C).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}hoursLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}tideStationName(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.__string(this.bb_pos+e,t):null}closestWaterLocation(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new v).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startTideEvents(t){t.startObject(5);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addEvents(t,e){t.addFieldOffset(1,e,0);}static createEventsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startEventsVector(t,e){t.startVector(4,e,4);}static addHours(t,e){t.addFieldOffset(2,e,0);}static createHoursVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startHoursVector(t,e){t.startVector(4,e,4);}static addTideStationName(t,e){t.addFieldOffset(3,e,0);}static addClosestWaterLocation(t,e){t.addFieldOffset(4,e,0);}static endTideEvents(t){return t.endObject()}}class H{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}startTime(){return this.bb.readUint32(this.bb_pos)}endTime(){return this.bb.readUint32(this.bb_pos+4)}static sizeOf(){return 8}static createTimePeriod(t,e,i){return t.prep(4,8),t.writeInt32(i),t.writeInt32(e),t.offset()}}class V{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsTrendDeviation(t,e){return (e||new V).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsTrendDeviation(t,e){return t.setPosition(t.position()+4),(e||new V).__init(t.readInt32(t.position())+t.position(),t)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}maxTemperatureChange(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}minTemperatureChange(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint8(this.bb_pos+t):0}dayPrecipitationChange(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint8(this.bb_pos+t):0}nightPrecipitationChange(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):0}static startTrendDeviation(t){t.startObject(6);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addForecastEnd(t,e){t.addFieldInt32(1,e,0);}static addMaxTemperatureChange(t,e){t.addFieldInt8(2,e,0);}static addMinTemperatureChange(t,e){t.addFieldInt8(3,e,0);}static addDayPrecipitationChange(t,e){t.addFieldInt8(4,e,0);}static addNightPrecipitationChange(t,e){t.addFieldInt8(5,e,0);}static endTrendDeviation(t){return t.endObject()}static createTrendDeviation(t,e,i,s,n,a,o){return V.startTrendDeviation(t),V.addForecastStart(t,e),V.addForecastEnd(t,i),V.addMaxTemperatureChange(t,s),V.addMinTemperatureChange(t,n),V.addDayPrecipitationChange(t,a),V.addNightPrecipitationChange(t,o),V.endTrendDeviation(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.IMMEDIATE=1]="IMMEDIATE",t[t.EXPECTED=2]="EXPECTED",t[t.FUTURE=3]="FUTURE",t[t.PAST=4]="PAST";}(r||(r={}));class x{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherAlertSummary(t,e){return (e||new x).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherAlertSummary(t,e){return t.setPosition(t.position()+4),(e||new x).__init(t.readInt32(t.position())+t.position(),t)}id(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new p).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}areaId(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}areaName(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.__string(this.bb_pos+e,t):null}attributionUrl(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.__string(this.bb_pos+e,t):null}countryCode(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.__string(this.bb_pos+e,t):null}description(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}token(t){const e=this.bb.__offset(this.bb_pos,16);return e?this.bb.__string(this.bb_pos+e,t):null}effectiveTime(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint32(this.bb_pos+t):0}expireTime(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readUint32(this.bb_pos+t):0}issuedTime(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readUint32(this.bb_pos+t):0}eventOnsetTime(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readUint32(this.bb_pos+t):null}eventEndTime(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readUint32(this.bb_pos+t):null}detailsUrl(t){const e=this.bb.__offset(this.bb_pos,28);return e?this.bb.__string(this.bb_pos+e,t):null}phenomenon(t){const e=this.bb.__offset(this.bb_pos,30);return e?this.bb.__string(this.bb_pos+e,t):null}severity(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readUint8(this.bb_pos+t):a.UNKNOWN}significance(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readUint8(this.bb_pos+t):o.UNKNOWN}source(t){const e=this.bb.__offset(this.bb_pos,36);return e?this.bb.__string(this.bb_pos+e,t):null}eventSource(t){const e=this.bb.__offset(this.bb_pos,38);return e?this.bb.__string(this.bb_pos+e,t):null}urgency(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readUint8(this.bb_pos+t):r.UNKNOWN}certainty(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readUint8(this.bb_pos+t):s.UNKNOWN}importance(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readUint8(this.bb_pos+t):0}responses(t){const e=this.bb.__offset(this.bb_pos,46);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):0}responsesLength(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.__vector_len(this.bb_pos+t):0}responsesArray(){const t=this.bb.__offset(this.bb_pos,46);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}area(t){const e=this.bb.__offset(this.bb_pos,48);return e?this.bb.__string(this.bb_pos+e,t):null}eventTexts(t,e){const i=this.bb.__offset(this.bb_pos,50);return i?(e||new T).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}eventTextsLength(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherAlertSummary(t){t.startObject(24);}static addId(t,e){t.addFieldOffset(0,e,0);}static addAreaId(t,e){t.addFieldOffset(1,e,0);}static addAreaName(t,e){t.addFieldOffset(2,e,0);}static addAttributionUrl(t,e){t.addFieldOffset(3,e,0);}static addCountryCode(t,e){t.addFieldOffset(4,e,0);}static addDescription(t,e){t.addFieldOffset(5,e,0);}static addToken(t,e){t.addFieldOffset(6,e,0);}static addEffectiveTime(t,e){t.addFieldInt32(7,e,0);}static addExpireTime(t,e){t.addFieldInt32(8,e,0);}static addIssuedTime(t,e){t.addFieldInt32(9,e,0);}static addEventOnsetTime(t,e){t.addFieldInt32(10,e,null);}static addEventEndTime(t,e){t.addFieldInt32(11,e,null);}static addDetailsUrl(t,e){t.addFieldOffset(12,e,0);}static addPhenomenon(t,e){t.addFieldOffset(13,e,0);}static addSeverity(t,e){t.addFieldInt8(14,e,a.UNKNOWN);}static addSignificance(t,e){t.addFieldInt8(15,e,o.UNKNOWN);}static addSource(t,e){t.addFieldOffset(16,e,0);}static addEventSource(t,e){t.addFieldOffset(17,e,0);}static addUrgency(t,e){t.addFieldInt8(18,e,r.UNKNOWN);}static addCertainty(t,e){t.addFieldInt8(19,e,s.UNKNOWN);}static addImportance(t,e){t.addFieldInt8(20,e,0);}static addResponses(t,e){t.addFieldOffset(21,e,0);}static createResponsesVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startResponsesVector(t,e){t.startVector(1,e,1);}static addArea(t,e){t.addFieldOffset(22,e,0);}static addEventTexts(t,e){t.addFieldOffset(23,e,0);}static createEventTextsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startEventTextsVector(t,e){t.startVector(4,e,4);}static endWeatherAlertSummary(t){return t.endObject()}static createWeatherAlertSummary(t,e,i,s,n,a,o,r,b,d,_,c,h,p,l,u,f,m,y,I,T,E,S,A,O){return x.startWeatherAlertSummary(t),x.addId(t,e),x.addAreaId(t,i),x.addAreaName(t,s),x.addAttributionUrl(t,n),x.addCountryCode(t,a),x.addDescription(t,o),x.addToken(t,r),x.addEffectiveTime(t,b),x.addExpireTime(t,d),x.addIssuedTime(t,_),null!==c&&x.addEventOnsetTime(t,c),null!==h&&x.addEventEndTime(t,h),x.addDetailsUrl(t,p),x.addPhenomenon(t,l),x.addSeverity(t,u),x.addSignificance(t,f),x.addSource(t,m),x.addEventSource(t,y),x.addUrgency(t,I),x.addCertainty(t,T),x.addImportance(t,E),x.addResponses(t,S),x.addArea(t,A),x.addEventTexts(t,O),x.endWeatherAlertSummary(t)}}class B{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherAlertCollectionData(t,e){return (e||new B).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherAlertCollectionData(t,e){return t.setPosition(t.position()+4),(e||new B).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}detailsUrl(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}alerts(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new x).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}alertsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherAlertCollectionData(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addDetailsUrl(t,e){t.addFieldOffset(1,e,0);}static addAlerts(t,e){t.addFieldOffset(2,e,0);}static createAlertsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startAlertsVector(t,e){t.startVector(4,e,4);}static endWeatherAlertCollectionData(t){return t.endObject()}static createWeatherAlertCollectionData(t,e,i,s){return B.startWeatherAlertCollectionData(t),B.addMetadata(t,e),B.addDetailsUrl(t,i),B.addAlerts(t,s),B.endWeatherAlertCollectionData(t)}}class Y{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherChanges(t,e){return (e||new Y).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherChanges(t,e){return t.setPosition(t.position()+4),(e||new Y).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}changes(t,e){const i=this.bb.__offset(this.bb_pos,10);return i?(e||new V).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}changesLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherChanges(t){t.startObject(4);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addForecastStart(t,e){t.addFieldInt32(1,e,0);}static addForecastEnd(t,e){t.addFieldInt32(2,e,0);}static addChanges(t,e){t.addFieldOffset(3,e,0);}static createChangesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startChangesVector(t,e){t.startVector(4,e,4);}static endWeatherChanges(t){return t.endObject()}static createWeatherChanges(t,e,i,s,n){return Y.startWeatherChanges(t),Y.addMetadata(t,e),Y.addForecastStart(t,i),Y.addForecastEnd(t,s),Y.addChanges(t,n),Y.endWeatherChanges(t)}}!function(t){t[t.DAY=0]="DAY",t[t.HOUR=1]="HOUR",t[t.TIME_OF_DAY=2]="TIME_OF_DAY",t[t.DAY_TIME_OF_DAY=3]="DAY_TIME_OF_DAY",t[t.AIR_PRESSURE=4]="AIR_PRESSURE",t[t.DISTANCE=5]="DISTANCE",t[t.INDEX=6]="INDEX",t[t.MOON_PHASE=7]="MOON_PHASE",t[t.PERCENTAGE=8]="PERCENTAGE",t[t.PRECIPITATION_AMOUNT=9]="PRECIPITATION_AMOUNT",t[t.PRECIPITATION_RATE=10]="PRECIPITATION_RATE",t[t.SNOW_AMOUNT=11]="SNOW_AMOUNT",t[t.SNOW_RATE=12]="SNOW_RATE",t[t.TEMPERATURE=13]="TEMPERATURE",t[t.VISIBILITY_DISTANCE=14]="VISIBILITY_DISTANCE",t[t.WIND_DIRECTION=15]="WIND_DIRECTION",t[t.WIND_SPEED=16]="WIND_SPEED";}(b||(b={}));class G{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherHighlightsStatement(t,e){return (e||new G).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherHighlightsStatement(t,e){return t.setPosition(t.position()+4),(e||new G).__init(t.readInt32(t.position())+t.position(),t)}statementText(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}symbolNames(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}symbolNamesLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}conditions(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):0}conditionsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionsArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}startTime(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint32(this.bb_pos+t):0}detailsUrl(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}originalStatements(t,e){const i=this.bb.__offset(this.bb_pos,16);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}originalStatementsLength(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.__vector_len(this.bb_pos+t):0}statementReasons(t,e){const i=this.bb.__offset(this.bb_pos,18);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}statementReasonsLength(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.__vector_len(this.bb_pos+t):0}priority(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readFloat32(this.bb_pos+t):0}static startWeatherHighlightsStatement(t){t.startObject(9);}static addStatementText(t,e){t.addFieldOffset(0,e,0);}static addSymbolNames(t,e){t.addFieldOffset(1,e,0);}static createSymbolNamesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSymbolNamesVector(t,e){t.startVector(4,e,4);}static addConditions(t,e){t.addFieldOffset(2,e,0);}static createConditionsVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionsVector(t,e){t.startVector(1,e,1);}static addStartTime(t,e){t.addFieldInt32(3,e,0);}static addEndTime(t,e){t.addFieldInt32(4,e,0);}static addDetailsUrl(t,e){t.addFieldOffset(5,e,0);}static addOriginalStatements(t,e){t.addFieldOffset(6,e,0);}static createOriginalStatementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startOriginalStatementsVector(t,e){t.startVector(4,e,4);}static addStatementReasons(t,e){t.addFieldOffset(7,e,0);}static createStatementReasonsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startStatementReasonsVector(t,e){t.startVector(4,e,4);}static addPriority(t,e){t.addFieldFloat32(8,e,0);}static endWeatherHighlightsStatement(t){return t.endObject()}static createWeatherHighlightsStatement(t,e,i,s,n,a,o,r,b,d){return G.startWeatherHighlightsStatement(t),G.addStatementText(t,e),G.addSymbolNames(t,i),G.addConditions(t,s),G.addStartTime(t,n),G.addEndTime(t,a),G.addDetailsUrl(t,o),G.addOriginalStatements(t,r),G.addStatementReasons(t,b),G.addPriority(t,d),G.endWeatherHighlightsStatement(t)}}class j{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherHighlights(t,e){return (e||new j).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherHighlights(t,e){return t.setPosition(t.position()+4),(e||new j).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}locale(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}tempUnits(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}windUnits(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint8(this.bb_pos+t):0}precipUnits(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint8(this.bb_pos+t):0}distanceUnits(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):0}pressureUnits(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):0}statements(t,e){const i=this.bb.__offset(this.bb_pos,18);return i?(e||new G).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}statementsLength(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.__vector_len(this.bb_pos+t):0}highlightsVersion(t){const e=this.bb.__offset(this.bb_pos,20);return e?this.bb.__string(this.bb_pos+e,t):null}static startWeatherHighlights(t){t.startObject(9);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addLocale(t,e){t.addFieldOffset(1,e,0);}static addTempUnits(t,e){t.addFieldInt8(2,e,0);}static addWindUnits(t,e){t.addFieldInt8(3,e,0);}static addPrecipUnits(t,e){t.addFieldInt8(4,e,0);}static addDistanceUnits(t,e){t.addFieldInt8(5,e,0);}static addPressureUnits(t,e){t.addFieldInt8(6,e,0);}static addStatements(t,e){t.addFieldOffset(7,e,0);}static createStatementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startStatementsVector(t,e){t.startVector(4,e,4);}static addHighlightsVersion(t,e){t.addFieldOffset(8,e,0);}static endWeatherHighlights(t){return t.endObject()}static createWeatherHighlights(t,e,i,s,n,a,o,r,b,d){return j.startWeatherHighlights(t),j.addMetadata(t,e),j.addLocale(t,i),j.addTempUnits(t,s),j.addWindUnits(t,n),j.addPrecipUnits(t,a),j.addDistanceUnits(t,o),j.addPressureUnits(t,r),j.addStatements(t,b),j.addHighlightsVersion(t,d),j.endWeatherHighlights(t)}}class K{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherHighlightsResponseParameter(t,e){return (e||new K).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherHighlightsResponseParameter(t,e){return t.setPosition(t.position()+4),(e||new K).__init(t.readInt32(t.position())+t.position(),t)}token(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}value(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}type(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):b.DAY}static startWeatherHighlightsResponseParameter(t){t.startObject(3);}static addToken(t,e){t.addFieldOffset(0,e,0);}static addValue(t,e){t.addFieldFloat32(1,e,0);}static addType(t,e){t.addFieldInt8(2,e,b.DAY);}static endWeatherHighlightsResponseParameter(t){return t.endObject()}static createWeatherHighlightsResponseParameter(t,e,i,s){return K.startWeatherHighlightsResponseParameter(t),K.addToken(t,e),K.addValue(t,i),K.addType(t,s),K.endWeatherHighlightsResponseParameter(t)}}class z{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherHighlightsResponseStatement(t,e){return (e||new z).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherHighlightsResponseStatement(t,e){return t.setPosition(t.position()+4),(e||new z).__init(t.readInt32(t.position())+t.position(),t)}token(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.__string(this.bb_pos+e,t):null}symbolNames(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}symbolNamesLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}conditions(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):0}conditionsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionsArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}parameters(t,e){const i=this.bb.__offset(this.bb_pos,10);return i?(e||new K).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}parametersLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}startTime(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint32(this.bb_pos+t):0}static startWeatherHighlightsResponseStatement(t){t.startObject(6);}static addToken(t,e){t.addFieldOffset(0,e,0);}static addSymbolNames(t,e){t.addFieldOffset(1,e,0);}static createSymbolNamesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSymbolNamesVector(t,e){t.startVector(4,e,4);}static addConditions(t,e){t.addFieldOffset(2,e,0);}static createConditionsVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionsVector(t,e){t.startVector(1,e,1);}static addParameters(t,e){t.addFieldOffset(3,e,0);}static createParametersVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startParametersVector(t,e){t.startVector(4,e,4);}static addStartTime(t,e){t.addFieldInt32(4,e,0);}static addEndTime(t,e){t.addFieldInt32(5,e,0);}static endWeatherHighlightsResponseStatement(t){return t.endObject()}static createWeatherHighlightsResponseStatement(t,e,i,s,n,a,o){return z.startWeatherHighlightsResponseStatement(t),z.addToken(t,e),z.addSymbolNames(t,i),z.addConditions(t,s),z.addParameters(t,n),z.addStartTime(t,a),z.addEndTime(t,o),z.endWeatherHighlightsResponseStatement(t)}}class Z{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherHighlightsResponse(t,e){return (e||new Z).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherHighlightsResponse(t,e){return t.setPosition(t.position()+4),(e||new Z).__init(t.readInt32(t.position())+t.position(),t)}statements(t,e){const i=this.bb.__offset(this.bb_pos,4);return i?(e||new z).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}statementsLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}highlightsVersion(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}expirationTime(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}static startWeatherHighlightsResponse(t){t.startObject(3);}static addStatements(t,e){t.addFieldOffset(0,e,0);}static createStatementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startStatementsVector(t,e){t.startVector(4,e,4);}static addHighlightsVersion(t,e){t.addFieldOffset(1,e,0);}static addExpirationTime(t,e){t.addFieldInt32(2,e,0);}static endWeatherHighlightsResponse(t){return t.endObject()}static createWeatherHighlightsResponse(t,e,i,s){return Z.startWeatherHighlightsResponse(t),Z.addStatements(t,e),Z.addHighlightsVersion(t,i),Z.addExpirationTime(t,s),Z.endWeatherHighlightsResponse(t)}}var Q,X,k,$,q,J,tt=Object.freeze({__proto__:null,AirQuality:c,Article:l,CallToAction:h,get Certainty(){return s},get ComparisonTrend(){return i},Condition:f,DailySummary:y,DataNotice:I,DaySummary:m,EventText:T,ForecastMinute:E,ForecastSummary:A,get ForecastSummaryContext(){return n},ForecastSummaryStatement:S,HistoricalComparison:O,HistoricalComparisons:R,HourMarineConditions:N,HourOfYearWeatherStatistics:g,HourTide:C,HourlyMarineConditions:U,HourlyWeatherStatistics:D,Location:v,LocationInfo:L,Metadata:d,Parameter:u,Pollutant:_,Quantiles:P,Range:M,get Severity(){return a},get SignificanceType(){return o},Swell:F,TideEvent:W,TideEvents:w,TimePeriod:H,TrendDeviation:V,UUID:p,get Urgency(){return r},WeatherAlertCollectionData:B,WeatherAlertSummary:x,WeatherChanges:Y,get WeatherHighlightParameterType(){return b},WeatherHighlights:j,WeatherHighlightsResponse:Z,WeatherHighlightsResponseParameter:K,WeatherHighlightsResponseStatement:z,WeatherHighlightsStatement:G});!function(t){t[t.MEAN=0]="MEAN";}(Q||(Q={})),function(t){t[t.TEMPERATURE_MIN=0]="TEMPERATURE_MIN",t[t.TEMPERATURE_MAX=1]="TEMPERATURE_MAX",t[t.PRECIPITATION=2]="PRECIPITATION",t[t.SNOW=3]="SNOW",t[t.UVI=4]="UVI";}(X||(X={})),function(t){t[t.CLEAR=0]="CLEAR",t[t.HAIL=1]="HAIL",t[t.POSSIBLE_HAIL=2]="POSSIBLE_HAIL",t[t.SLEET=3]="SLEET",t[t.POSSIBLE_SLEET=4]="POSSIBLE_SLEET",t[t.HEAVY_RAIN=5]="HEAVY_RAIN",t[t.RAIN=6]="RAIN",t[t.DRIZZLE=7]="DRIZZLE",t[t.POSSIBLE_DRIZZLE=8]="POSSIBLE_DRIZZLE",t[t.HEAVY_SNOW=9]="HEAVY_SNOW",t[t.SNOW=10]="SNOW",t[t.FLURRIES=11]="FLURRIES",t[t.POSSIBLE_FLURRIES=12]="POSSIBLE_FLURRIES";}(k||(k={})),function(t){t[t.CLEAR=0]="CLEAR",t[t.RAIN=1]="RAIN",t[t.SNOW=2]="SNOW",t[t.SLEET=3]="SLEET",t[t.HAIL=4]="HAIL",t[t.PRECIPITATION=5]="PRECIPITATION",t[t.MIXED=6]="MIXED";}($||($={}));class et{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPrecipitationAmountByType(t,e){return (e||new et).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPrecipitationAmountByType(t,e){return t.setPosition(t.position()+4),(e||new et).__init(t.readInt32(t.position())+t.position(),t)}precipitationType(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):$.CLEAR}expected(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}minimumSnow(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}maximumSnow(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}expectedSnow(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}static startPrecipitationAmountByType(t){t.startObject(5);}static addPrecipitationType(t,e){t.addFieldInt8(0,e,$.CLEAR);}static addExpected(t,e){t.addFieldFloat32(1,e,0);}static addMinimumSnow(t,e){t.addFieldFloat32(2,e,0);}static addMaximumSnow(t,e){t.addFieldFloat32(3,e,0);}static addExpectedSnow(t,e){t.addFieldFloat32(4,e,0);}static endPrecipitationAmountByType(t){return t.endObject()}static createPrecipitationAmountByType(t,e,i,s,n,a){return et.startPrecipitationAmountByType(t),et.addPrecipitationType(t,e),et.addExpected(t,i),et.addMinimumSnow(t,s),et.addMaximumSnow(t,n),et.addExpectedSnow(t,a),et.endPrecipitationAmountByType(t)}}!function(t){t[t.RISING=0]="RISING",t[t.FALLING=1]="FALLING",t[t.STEADY=2]="STEADY";}(q||(q={})),function(t){t[t.CLEAR=0]="CLEAR",t[t.BLIZZARD=1]="BLIZZARD",t[t.BLOWING_DUST=2]="BLOWING_DUST",t[t.BLOWING_SNOW=3]="BLOWING_SNOW",t[t.BREEZY=4]="BREEZY",t[t.CLOUDY=5]="CLOUDY",t[t.DRIZZLE=6]="DRIZZLE",t[t.FLURRIES=7]="FLURRIES",t[t.FOGGY=8]="FOGGY",t[t.FREEZING_DRIZZLE=9]="FREEZING_DRIZZLE",t[t.FREEZING_RAIN=10]="FREEZING_RAIN",t[t.FRIGID=11]="FRIGID",t[t.HAIL=12]="HAIL",t[t.HAZE=13]="HAZE",t[t.HEAVY_RAIN=14]="HEAVY_RAIN",t[t.HEAVY_SNOW=15]="HEAVY_SNOW",t[t.HOT=16]="HOT",t[t.HURRICANE=17]="HURRICANE",t[t.ISOLATED_THUNDERSTORMS=18]="ISOLATED_THUNDERSTORMS",t[t.MOSTLY_CLEAR=19]="MOSTLY_CLEAR",t[t.MOSTLY_CLOUDY=20]="MOSTLY_CLOUDY",t[t.PARTLY_CLOUDY=21]="PARTLY_CLOUDY",t[t.RAIN=22]="RAIN",t[t.SCATTERED_THUNDERSTORMS=23]="SCATTERED_THUNDERSTORMS",t[t.SLEET=24]="SLEET",t[t.SMOKY=25]="SMOKY",t[t.SNOW=26]="SNOW",t[t.STRONG_STORMS=27]="STRONG_STORMS",t[t.SUN_FLURRIES=28]="SUN_FLURRIES",t[t.SUN_SHOWERS=29]="SUN_SHOWERS",t[t.THUNDERSTORMS=30]="THUNDERSTORMS",t[t.TROPICAL_STORM=31]="TROPICAL_STORM",t[t.WINDY=32]="WINDY",t[t.WINTRY_MIX=33]="WINTRY_MIX",t[t.ISOLATED_SHOWERS=34]="ISOLATED_SHOWERS",t[t.SCATTERED_SHOWERS=35]="SCATTERED_SHOWERS",t[t.ISOLATED_SNOW_SHOWERS=36]="ISOLATED_SNOW_SHOWERS",t[t.SCATTERED_SNOW_SHOWERS=37]="SCATTERED_SNOW_SHOWERS";}(J||(J={}));let it=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsCurrentWeatherData(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsCurrentWeatherData(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}asOf(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readInt8(this.bb_pos+t):0}conditionCode(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):J.CLEAR}daylight(){const t=this.bb.__offset(this.bb_pos,18);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}humidity(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readInt8(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount1h(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount6h(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount24h(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountNext1h(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountNext6h(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountNext24h(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountNext1hByType(t,e){const i=this.bb.__offset(this.bb_pos,36);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext1hByTypeLength(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountNext6hByType(t,e){const i=this.bb.__offset(this.bb_pos,38);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext6hByTypeLength(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountNext24hByType(t,e){const i=this.bb.__offset(this.bb_pos,40);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext24hByTypeLength(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious1hByType(t,e){const i=this.bb.__offset(this.bb_pos,42);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious1hByTypeLength(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious6hByType(t,e){const i=this.bb.__offset(this.bb_pos,44);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious6hByTypeLength(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious24hByType(t,e){const i=this.bb.__offset(this.bb_pos,46);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious24hByTypeLength(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readFloat32(this.bb_pos+t):0}pressure(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}pressureTrend(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readUint8(this.bb_pos+t):q.RISING}snowfallAmount1h(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmount6h(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmount24h(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmountNext1h(){const t=this.bb.__offset(this.bb_pos,60);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmountNext6h(){const t=this.bb.__offset(this.bb_pos,62);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmountNext24h(){const t=this.bb.__offset(this.bb_pos,64);return t?this.bb.readFloat32(this.bb_pos+t):0}temperature(){const t=this.bb.__offset(this.bb_pos,66);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparent(){const t=this.bb.__offset(this.bb_pos,68);return t?this.bb.readFloat32(this.bb_pos+t):0}reserved0(){const t=this.bb.__offset(this.bb_pos,70);return t?this.bb.readFloat32(this.bb_pos+t):null}temperatureDewPoint(){const t=this.bb.__offset(this.bb_pos,72);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndex(){const t=this.bb.__offset(this.bb_pos,74);return t?this.bb.readUint8(this.bb_pos+t):0}visibility(){const t=this.bb.__offset(this.bb_pos,76);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,78);return t?this.bb.readUint16(this.bb_pos+t):0}windGust(){const t=this.bb.__offset(this.bb_pos,80);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,82);return t?this.bb.readFloat32(this.bb_pos+t):0}static startCurrentWeatherData(t){t.startObject(40);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addAsOf(t,e){t.addFieldInt32(1,e,0);}static addCloudCover(t,e){t.addFieldInt8(2,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(4,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(5,e,0);}static addConditionCode(t,e){t.addFieldInt8(6,e,J.CLEAR);}static addDaylight(t,e){t.addFieldInt8(7,+e,0);}static addHumidity(t,e){t.addFieldInt8(8,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(9,e,0);}static addPrecipitationAmount1h(t,e){t.addFieldFloat32(10,e,0);}static addPrecipitationAmount6h(t,e){t.addFieldFloat32(11,e,0);}static addPrecipitationAmount24h(t,e){t.addFieldFloat32(12,e,0);}static addPrecipitationAmountNext1h(t,e){t.addFieldFloat32(13,e,0);}static addPrecipitationAmountNext6h(t,e){t.addFieldFloat32(14,e,0);}static addPrecipitationAmountNext24h(t,e){t.addFieldFloat32(15,e,0);}static addPrecipitationAmountNext1hByType(t,e){t.addFieldOffset(16,e,0);}static createPrecipitationAmountNext1hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext1hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountNext6hByType(t,e){t.addFieldOffset(17,e,0);}static createPrecipitationAmountNext6hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext6hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountNext24hByType(t,e){t.addFieldOffset(18,e,0);}static createPrecipitationAmountNext24hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext24hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious1hByType(t,e){t.addFieldOffset(19,e,0);}static createPrecipitationAmountPrevious1hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious1hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious6hByType(t,e){t.addFieldOffset(20,e,0);}static createPrecipitationAmountPrevious6hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious6hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious24hByType(t,e){t.addFieldOffset(21,e,0);}static createPrecipitationAmountPrevious24hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious24hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(22,e,0);}static addPressure(t,e){t.addFieldFloat32(23,e,0);}static addPressureTrend(t,e){t.addFieldInt8(24,e,q.RISING);}static addSnowfallAmount1h(t,e){t.addFieldFloat32(25,e,0);}static addSnowfallAmount6h(t,e){t.addFieldFloat32(26,e,0);}static addSnowfallAmount24h(t,e){t.addFieldFloat32(27,e,0);}static addSnowfallAmountNext1h(t,e){t.addFieldFloat32(28,e,0);}static addSnowfallAmountNext6h(t,e){t.addFieldFloat32(29,e,0);}static addSnowfallAmountNext24h(t,e){t.addFieldFloat32(30,e,0);}static addTemperature(t,e){t.addFieldFloat32(31,e,0);}static addTemperatureApparent(t,e){t.addFieldFloat32(32,e,0);}static addReserved0(t,e){t.addFieldFloat32(33,e,null);}static addTemperatureDewPoint(t,e){t.addFieldFloat32(34,e,0);}static addUvIndex(t,e){t.addFieldInt8(35,e,0);}static addVisibility(t,e){t.addFieldFloat32(36,e,0);}static addWindDirection(t,e){t.addFieldInt16(37,e,0);}static addWindGust(t,e){t.addFieldFloat32(38,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(39,e,0);}static endCurrentWeatherData(t){return t.endObject()}static createCurrentWeatherData(e,i,s,n,a,o,r,b,d,_,c,h,p,l,u,f,m,y,I,T,E,S,A,O,R,F,N,P,g,C,v,U,D,L,M,W,w,H,V,x,B){return t.startCurrentWeatherData(e),t.addMetadata(e,i),t.addAsOf(e,s),t.addCloudCover(e,n),t.addCloudCoverLowAltPct(e,a),t.addCloudCoverMidAltPct(e,o),t.addCloudCoverHighAltPct(e,r),t.addConditionCode(e,b),t.addDaylight(e,d),t.addHumidity(e,_),t.addPerceivedPrecipitationIntensity(e,c),t.addPrecipitationAmount1h(e,h),t.addPrecipitationAmount6h(e,p),t.addPrecipitationAmount24h(e,l),t.addPrecipitationAmountNext1h(e,u),t.addPrecipitationAmountNext6h(e,f),t.addPrecipitationAmountNext24h(e,m),t.addPrecipitationAmountNext1hByType(e,y),t.addPrecipitationAmountNext6hByType(e,I),t.addPrecipitationAmountNext24hByType(e,T),t.addPrecipitationAmountPrevious1hByType(e,E),t.addPrecipitationAmountPrevious6hByType(e,S),t.addPrecipitationAmountPrevious24hByType(e,A),t.addPrecipitationIntensity(e,O),t.addPressure(e,R),t.addPressureTrend(e,F),t.addSnowfallAmount1h(e,N),t.addSnowfallAmount6h(e,P),t.addSnowfallAmount24h(e,g),t.addSnowfallAmountNext1h(e,C),t.addSnowfallAmountNext6h(e,v),t.addSnowfallAmountNext24h(e,U),t.addTemperature(e,D),t.addTemperatureApparent(e,L),null!==M&&t.addReserved0(e,M),t.addTemperatureDewPoint(e,W),t.addUvIndex(e,w),t.addVisibility(e,H),t.addWindDirection(e,V),t.addWindGust(e,x),t.addWindSpeed(e,B),t.endCurrentWeatherData(e)}},st=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayPartForecast(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsDayPartForecast(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readInt8(this.bb_pos+t):0}conditionCode(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):J.CLEAR}humidity(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMax(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMin(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationAmount(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountByType(t,e){const i=this.bb.__offset(this.bb_pos,26);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountByTypeLength(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationChance(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readUint8(this.bb_pos+t):$.CLEAR}snowfallAmount(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMax(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMin(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMax(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMin(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readUint16(this.bb_pos+t):0}windGustSpeedMax(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedMax(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}perceivedPrecipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndexMin(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readUint8(this.bb_pos+t):0}uvIndexMax(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readUint8(this.bb_pos+t):0}temperatureApparentMin(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparentMax(){const t=this.bb.__offset(this.bb_pos,60);return t?this.bb.readFloat32(this.bb_pos+t):0}daylight(){const t=this.bb.__offset(this.bb_pos,62);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}static startDayPartForecast(t){t.startObject(30);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addForecastEnd(t,e){t.addFieldInt32(1,e,0);}static addCloudCover(t,e){t.addFieldInt8(2,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(4,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(5,e,0);}static addConditionCode(t,e){t.addFieldInt8(6,e,J.CLEAR);}static addHumidity(t,e){t.addFieldInt8(7,e,0);}static addHumidityMax(t,e){t.addFieldInt8(8,e,0);}static addHumidityMin(t,e){t.addFieldInt8(9,e,0);}static addPrecipitationAmount(t,e){t.addFieldFloat32(10,e,0);}static addPrecipitationAmountByType(t,e){t.addFieldOffset(11,e,0);}static createPrecipitationAmountByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationChance(t,e){t.addFieldInt8(12,e,0);}static addPrecipitationType(t,e){t.addFieldInt8(13,e,$.CLEAR);}static addSnowfallAmount(t,e){t.addFieldFloat32(14,e,0);}static addTemperatureMax(t,e){t.addFieldFloat32(15,e,0);}static addTemperatureMin(t,e){t.addFieldFloat32(16,e,0);}static addVisibilityMax(t,e){t.addFieldFloat32(17,e,0);}static addVisibilityMin(t,e){t.addFieldFloat32(18,e,0);}static addWindDirection(t,e){t.addFieldInt16(19,e,0);}static addWindGustSpeedMax(t,e){t.addFieldFloat32(20,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(21,e,0);}static addWindSpeedMax(t,e){t.addFieldFloat32(22,e,0);}static addPrecipitationIntensityMax(t,e){t.addFieldFloat32(23,e,0);}static addPerceivedPrecipitationIntensityMax(t,e){t.addFieldFloat32(24,e,0);}static addUvIndexMin(t,e){t.addFieldInt8(25,e,0);}static addUvIndexMax(t,e){t.addFieldInt8(26,e,0);}static addTemperatureApparentMin(t,e){t.addFieldFloat32(27,e,0);}static addTemperatureApparentMax(t,e){t.addFieldFloat32(28,e,0);}static addDaylight(t,e){t.addFieldInt8(29,+e,0);}static endDayPartForecast(t){return t.endObject()}static createDayPartForecast(e,i,s,n,a,o,r,b,d,_,c,h,p,l,u,f,m,y,I,T,E,S,A,O,R,F,N,P,g,C,v){return t.startDayPartForecast(e),t.addForecastStart(e,i),t.addForecastEnd(e,s),t.addCloudCover(e,n),t.addCloudCoverLowAltPct(e,a),t.addCloudCoverMidAltPct(e,o),t.addCloudCoverHighAltPct(e,r),t.addConditionCode(e,b),t.addHumidity(e,d),t.addHumidityMax(e,_),t.addHumidityMin(e,c),t.addPrecipitationAmount(e,h),t.addPrecipitationAmountByType(e,p),t.addPrecipitationChance(e,l),t.addPrecipitationType(e,u),t.addSnowfallAmount(e,f),t.addTemperatureMax(e,m),t.addTemperatureMin(e,y),t.addVisibilityMax(e,I),t.addVisibilityMin(e,T),t.addWindDirection(e,E),t.addWindGustSpeedMax(e,S),t.addWindSpeed(e,A),t.addWindSpeedMax(e,O),t.addPrecipitationIntensityMax(e,R),t.addPerceivedPrecipitationIntensityMax(e,F),t.addUvIndexMin(e,N),t.addUvIndexMax(e,P),t.addTemperatureApparentMin(e,g),t.addTemperatureApparentMax(e,C),t.addDaylight(e,v),t.endDayPartForecast(e)}};var nt;!function(t){t[t.NEW=0]="NEW",t[t.WAXING_CRESCENT=1]="WAXING_CRESCENT",t[t.FIRST_QUARTER=2]="FIRST_QUARTER",t[t.WAXING_GIBBOUS=3]="WAXING_GIBBOUS",t[t.FULL=4]="FULL",t[t.WANING_GIBBOUS=5]="WANING_GIBBOUS",t[t.THIRD_QUARTER=6]="THIRD_QUARTER",t[t.WANING_CRESCENT=7]="WANING_CRESCENT";}(nt||(nt={}));let at=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayWeatherConditions(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsDayWeatherConditions(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}conditionCode(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):J.CLEAR}humidityMax(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMin(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}maxUvIndex(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):0}moonPhase(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):nt.NEW}moonrise(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint32(this.bb_pos+t):null}moonset(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readUint32(this.bb_pos+t):null}precipitationAmount(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountByType(t,e){const i=this.bb.__offset(this.bb_pos,24);return i?(e||new et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountByTypeLength(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationChance(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readUint8(this.bb_pos+t):$.CLEAR}snowfallAmount(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readFloat32(this.bb_pos+t):0}solarMidnight(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readUint32(this.bb_pos+t):null}solarNoon(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readUint32(this.bb_pos+t):null}sunrise(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseCivil(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseNautical(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseAstronomical(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readUint32(this.bb_pos+t):null}sunset(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetCivil(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetNautical(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetAstronomical(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readUint32(this.bb_pos+t):null}temperatureMax(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMaxTime(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readUint32(this.bb_pos+t):null}temperatureMin(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMinTime(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readUint32(this.bb_pos+t):null}windGustSpeedMax(){const t=this.bb.__offset(this.bb_pos,60);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedAvg(){const t=this.bb.__offset(this.bb_pos,62);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedMax(){const t=this.bb.__offset(this.bb_pos,64);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMax(){const t=this.bb.__offset(this.bb_pos,66);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMin(){const t=this.bb.__offset(this.bb_pos,68);return t?this.bb.readFloat32(this.bb_pos+t):0}daytimeForecast(t){const e=this.bb.__offset(this.bb_pos,70);return e?(t||new st).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}overnightForecast(t){const e=this.bb.__offset(this.bb_pos,72);return e?(t||new st).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}restOfDayForecast(t){const e=this.bb.__offset(this.bb_pos,74);return e?(t||new st).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startDayWeatherConditions(t){t.startObject(36);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addForecastEnd(t,e){t.addFieldInt32(1,e,0);}static addConditionCode(t,e){t.addFieldInt8(2,e,J.CLEAR);}static addHumidityMax(t,e){t.addFieldInt8(3,e,0);}static addHumidityMin(t,e){t.addFieldInt8(4,e,0);}static addMaxUvIndex(t,e){t.addFieldInt8(5,e,0);}static addMoonPhase(t,e){t.addFieldInt8(6,e,nt.NEW);}static addMoonrise(t,e){t.addFieldInt32(7,e,null);}static addMoonset(t,e){t.addFieldInt32(8,e,null);}static addPrecipitationAmount(t,e){t.addFieldFloat32(9,e,0);}static addPrecipitationAmountByType(t,e){t.addFieldOffset(10,e,0);}static createPrecipitationAmountByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationChance(t,e){t.addFieldInt8(11,e,0);}static addPrecipitationType(t,e){t.addFieldInt8(12,e,$.CLEAR);}static addSnowfallAmount(t,e){t.addFieldFloat32(13,e,0);}static addSolarMidnight(t,e){t.addFieldInt32(14,e,null);}static addSolarNoon(t,e){t.addFieldInt32(15,e,null);}static addSunrise(t,e){t.addFieldInt32(16,e,null);}static addSunriseCivil(t,e){t.addFieldInt32(17,e,null);}static addSunriseNautical(t,e){t.addFieldInt32(18,e,null);}static addSunriseAstronomical(t,e){t.addFieldInt32(19,e,null);}static addSunset(t,e){t.addFieldInt32(20,e,null);}static addSunsetCivil(t,e){t.addFieldInt32(21,e,null);}static addSunsetNautical(t,e){t.addFieldInt32(22,e,null);}static addSunsetAstronomical(t,e){t.addFieldInt32(23,e,null);}static addTemperatureMax(t,e){t.addFieldFloat32(24,e,0);}static addTemperatureMaxTime(t,e){t.addFieldInt32(25,e,null);}static addTemperatureMin(t,e){t.addFieldFloat32(26,e,0);}static addTemperatureMinTime(t,e){t.addFieldInt32(27,e,null);}static addWindGustSpeedMax(t,e){t.addFieldFloat32(28,e,0);}static addWindSpeedAvg(t,e){t.addFieldFloat32(29,e,0);}static addWindSpeedMax(t,e){t.addFieldFloat32(30,e,0);}static addVisibilityMax(t,e){t.addFieldFloat32(31,e,0);}static addVisibilityMin(t,e){t.addFieldFloat32(32,e,0);}static addDaytimeForecast(t,e){t.addFieldOffset(33,e,0);}static addOvernightForecast(t,e){t.addFieldOffset(34,e,0);}static addRestOfDayForecast(t,e){t.addFieldOffset(35,e,0);}static endDayWeatherConditions(t){return t.endObject()}},ot=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDailyForecastData(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsDailyForecastData(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}days(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new at).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}daysLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startDailyForecastData(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addDays(t,e){t.addFieldOffset(1,e,0);}static createDaysVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startDaysVector(t,e){t.startVector(4,e,4);}static endDailyForecastData(t){return t.endObject()}static createDailyForecastData(e,i,s){return t.startDailyForecastData(e),t.addMetadata(e,i),t.addDays(e,s),t.endDailyForecastData(e)}};class rt{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPrecipitationAmount(t,e){return (e||new rt).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPrecipitationAmount(t,e){return t.setPosition(t.position()+4),(e||new rt).__init(t.readInt32(t.position())+t.position(),t)}probability(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}averageAmount(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}averageSnowfallAmount(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}static startPrecipitationAmount(t){t.startObject(3);}static addProbability(t,e){t.addFieldInt8(0,e,0);}static addAverageAmount(t,e){t.addFieldFloat32(1,e,0);}static addAverageSnowfallAmount(t,e){t.addFieldFloat32(2,e,0);}static endPrecipitationAmount(t){return t.endObject()}static createPrecipitationAmount(t,e,i,s){return rt.startPrecipitationAmount(t),rt.addProbability(t,e),rt.addAverageAmount(t,i),rt.addAverageSnowfallAmount(t,s),rt.endPrecipitationAmount(t)}}let bt=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayOfYearWeatherStatistics(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsDayOfYearWeatherStatistics(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}dayOfYear(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readInt16(this.bb_pos+t):0}temperature(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new M).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitation(t){const e=this.bb.__offset(this.bb_pos,8);return e?(t||new rt).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startDayOfYearWeatherStatistics(t){t.startObject(3);}static addDayOfYear(t,e){t.addFieldInt16(0,e,0);}static addTemperature(t,e){t.addFieldOffset(1,e,0);}static addPrecipitation(t,e){t.addFieldOffset(2,e,0);}static endDayOfYearWeatherStatistics(t){return t.endObject()}};var dt,_t,ct;!function(t){t[t.MUCH_HIGHER=0]="MUCH_HIGHER",t[t.HIGHER=1]="HIGHER",t[t.NORMAL=2]="NORMAL",t[t.LOWER=3]="LOWER",t[t.MUCH_LOWER=4]="MUCH_LOWER";}(dt||(dt={})),function(t){t[t.STEADY=0]="STEADY",t[t.INC=1]="INC",t[t.DEC=2]="DEC";}(_t||(_t={})),function(t){t[t.IMPERIAL=0]="IMPERIAL",t[t.METRIC=1]="METRIC";}(ct||(ct={}));let ht=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastPeriodSummary(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsForecastPeriodSummary(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}startTime(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):null}condition(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):$.CLEAR}precipitationChance(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}static startForecastPeriodSummary(t){t.startObject(5);}static addStartTime(t,e){t.addFieldInt32(0,e,0);}static addEndTime(t,e){t.addFieldInt32(1,e,null);}static addCondition(t,e){t.addFieldInt8(2,e,$.CLEAR);}static addPrecipitationChance(t,e){t.addFieldInt8(3,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(4,e,0);}static endForecastPeriodSummary(t){return t.endObject()}static createForecastPeriodSummary(e,i,s,n,a,o){return t.startForecastPeriodSummary(e),t.addStartTime(e,i),null!==s&&t.addEndTime(e,s),t.addCondition(e,n),t.addPrecipitationChance(e,a),t.addPrecipitationIntensity(e,o),t.endForecastPeriodSummary(e)}},pt=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPeriodicForecast(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsPeriodicForecast(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}periodLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}periods(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new st).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}periodsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startPeriodicForecast(t){t.startObject(2);}static addPeriodLength(t,e){t.addFieldInt8(0,e,0);}static addPeriods(t,e){t.addFieldOffset(1,e,0);}static createPeriodsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPeriodsVector(t,e){t.startVector(4,e,4);}static endPeriodicForecast(t){return t.endObject()}static createPeriodicForecast(e,i,s){return t.startPeriodicForecast(e),t.addPeriodLength(e,i),t.addPeriods(e,s),t.endPeriodicForecast(e)}};class lt{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastPeriodic(t,e){return (e||new lt).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastPeriodic(t,e){return t.setPosition(t.position()+4),(e||new lt).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecasts(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new pt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}forecastsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startForecastPeriodic(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addForecasts(t,e){t.addFieldOffset(1,e,0);}static createForecastsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startForecastsVector(t,e){t.startVector(4,e,4);}static endForecastPeriodic(t){return t.endObject()}static createForecastPeriodic(t,e,i){return lt.startForecastPeriodic(t),lt.addMetadata(t,e),lt.addForecasts(t,i),lt.endForecastPeriodic(t)}}var ut,ft,mt;!function(t){t[t.INCHES=0]="INCHES",t[t.METRIC=1]="METRIC";}(ut||(ut={})),function(t){t[t.MILLIBAR=0]="MILLIBAR",t[t.IN_HG=1]="IN_HG",t[t.MM_HG=2]="MM_HG",t[t.HECTOPASCALS=3]="HECTOPASCALS",t[t.KILOPASCALS=4]="KILOPASCALS";}(ft||(ft={})),function(t){t[t.CELSIUS=0]="CELSIUS",t[t.FAHRENHEIT=1]="FAHRENHEIT";}(mt||(mt={}));let yt=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourWeatherConditions(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsHourWeatherConditions(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}conditionCode(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):J.CLEAR}daylight(){const t=this.bb.__offset(this.bb_pos,16);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}humidity(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readInt8(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationChance(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readUint8(this.bb_pos+t):$.CLEAR}pressure(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readFloat32(this.bb_pos+t):0}pressureTrend(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readUint8(this.bb_pos+t):q.RISING}snowfallIntensity(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmount(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.readFloat32(this.bb_pos+t):0}temperature(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparent(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readFloat32(this.bb_pos+t):0}reserved0(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readFloat32(this.bb_pos+t):null}temperatureDewPoint(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndex(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readUint8(this.bb_pos+t):0}visibility(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readUint16(this.bb_pos+t):0}windGust(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readFloat32(this.bb_pos+t):0}static startHourWeatherConditions(t){t.startObject(26);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addCloudCover(t,e){t.addFieldInt8(1,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(2,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(4,e,0);}static addConditionCode(t,e){t.addFieldInt8(5,e,J.CLEAR);}static addDaylight(t,e){t.addFieldInt8(6,+e,0);}static addHumidity(t,e){t.addFieldInt8(7,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(8,e,0);}static addPrecipitationAmount(t,e){t.addFieldFloat32(9,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(10,e,0);}static addPrecipitationChance(t,e){t.addFieldInt8(11,e,0);}static addPrecipitationType(t,e){t.addFieldInt8(12,e,$.CLEAR);}static addPressure(t,e){t.addFieldFloat32(13,e,0);}static addPressureTrend(t,e){t.addFieldInt8(14,e,q.RISING);}static addSnowfallIntensity(t,e){t.addFieldFloat32(15,e,0);}static addSnowfallAmount(t,e){t.addFieldFloat32(16,e,0);}static addTemperature(t,e){t.addFieldFloat32(17,e,0);}static addTemperatureApparent(t,e){t.addFieldFloat32(18,e,0);}static addReserved0(t,e){t.addFieldFloat32(19,e,null);}static addTemperatureDewPoint(t,e){t.addFieldFloat32(20,e,0);}static addUvIndex(t,e){t.addFieldInt8(21,e,0);}static addVisibility(t,e){t.addFieldFloat32(22,e,0);}static addWindDirection(t,e){t.addFieldInt16(23,e,0);}static addWindGust(t,e){t.addFieldFloat32(24,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(25,e,0);}static endHourWeatherConditions(t){return t.endObject()}static createHourWeatherConditions(e,i,s,n,a,o,r,b,d,_,c,h,p,l,u,f,m,y,I,T,E,S,A,O,R,F,N){return t.startHourWeatherConditions(e),t.addForecastStart(e,i),t.addCloudCover(e,s),t.addCloudCoverLowAltPct(e,n),t.addCloudCoverMidAltPct(e,a),t.addCloudCoverHighAltPct(e,o),t.addConditionCode(e,r),t.addDaylight(e,b),t.addHumidity(e,d),t.addPerceivedPrecipitationIntensity(e,_),t.addPrecipitationAmount(e,c),t.addPrecipitationIntensity(e,h),t.addPrecipitationChance(e,p),t.addPrecipitationType(e,l),t.addPressure(e,u),t.addPressureTrend(e,f),t.addSnowfallIntensity(e,m),t.addSnowfallAmount(e,y),t.addTemperature(e,I),t.addTemperatureApparent(e,T),null!==E&&t.addReserved0(e,E),t.addTemperatureDewPoint(e,S),t.addUvIndex(e,A),t.addVisibility(e,O),t.addWindDirection(e,R),t.addWindGust(e,F),t.addWindSpeed(e,N),t.endHourWeatherConditions(e)}},It=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourlyForecastData(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsHourlyForecastData(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}hours(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new yt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}hoursLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startHourlyForecastData(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addHours(t,e){t.addFieldOffset(1,e,0);}static createHoursVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startHoursVector(t,e){t.startVector(4,e,4);}static endHourlyForecastData(t){return t.endObject()}static createHourlyForecastData(e,i,s){return t.startHourlyForecastData(e),t.addMetadata(e,i),t.addHours(e,s),t.endHourlyForecastData(e)}};var Tt;!function(t){t[t.AIR_PRESSURE_DETAILS=0]="AIR_PRESSURE_DETAILS",t[t.AIR_QUALITY_DETAILS=1]="AIR_QUALITY_DETAILS",t[t.HUMIDITY_DETAILS=2]="HUMIDITY_DETAILS",t[t.MOON_DETAILS=3]="MOON_DETAILS",t[t.PRECIPITATION_DETAILS=4]="PRECIPITATION_DETAILS",t[t.PRECIPITATION_TREND_DETAIL=5]="PRECIPITATION_TREND_DETAIL",t[t.SEVERE_WEATHER=6]="SEVERE_WEATHER",t[t.SUNRISE_SUNSET_DETAILS=7]="SUNRISE_SUNSET_DETAILS",t[t.TEMPERATURE_DETAILS=8]="TEMPERATURE_DETAILS",t[t.TEMPERATURE_FEELS_LIKE_DETAILS=9]="TEMPERATURE_FEELS_LIKE_DETAILS",t[t.TEMPERATURE_TREND_DETAIL=10]="TEMPERATURE_TREND_DETAIL",t[t.TRENDS=11]="TRENDS",t[t.UV_DETAILS=12]="UV_DETAILS",t[t.VISIBILITY_DETAILS=13]="VISIBILITY_DETAILS",t[t.WIND_DETAILS=14]="WIND_DETAILS";}(Tt||(Tt={}));let Et=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPlacement(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsPlacement(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}priority(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}articles(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new l).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}articlesLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}placement(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):Tt.AIR_PRESSURE_DETAILS}static startPlacement(t){t.startObject(3);}static addPriority(t,e){t.addFieldInt8(0,e,0);}static addArticles(t,e){t.addFieldOffset(1,e,0);}static createArticlesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startArticlesVector(t,e){t.startVector(4,e,4);}static addPlacement(t,e){t.addFieldInt8(2,e,Tt.AIR_PRESSURE_DETAILS);}static endPlacement(t){return t.endObject()}static createPlacement(e,i,s,n){return t.startPlacement(e),t.addPriority(e,i),t.addArticles(e,s),t.addPlacement(e,n),t.endPlacement(e)}},St=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsNews(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsNews(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}placements(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new Et).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}placementsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startNews(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addPlacements(t,e){t.addFieldOffset(1,e,0);}static createPlacementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPlacementsVector(t,e){t.startVector(4,e,4);}static endNews(t){return t.endObject()}static createNews(e,i,s){return t.startNews(e),t.addMetadata(e,i),t.addPlacements(e,s),t.endNews(e)}},At=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsNextHourForecastData(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsNextHourForecastData(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}condition(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new f).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}conditionLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}summary(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new ht).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}summaryLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}forecastStart(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint32(this.bb_pos+t):null}forecastEnd(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint32(this.bb_pos+t):null}minutes(t,e){const i=this.bb.__offset(this.bb_pos,14);return i?(e||new E).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}minutesLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}static startNextHourForecastData(t){t.startObject(6);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addCondition(t,e){t.addFieldOffset(1,e,0);}static createConditionVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startConditionVector(t,e){t.startVector(4,e,4);}static addSummary(t,e){t.addFieldOffset(2,e,0);}static createSummaryVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSummaryVector(t,e){t.startVector(4,e,4);}static addForecastStart(t,e){t.addFieldInt32(3,e,null);}static addForecastEnd(t,e){t.addFieldInt32(4,e,null);}static addMinutes(t,e){t.addFieldOffset(5,e,0);}static createMinutesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startMinutesVector(t,e){t.startVector(4,e,4);}static endNextHourForecastData(t){return t.endObject()}static createNextHourForecastData(e,i,s,n,a,o,r){return t.startNextHourForecastData(e),t.addMetadata(e,i),t.addCondition(e,s),t.addSummary(e,n),null!==a&&t.addForecastStart(e,a),null!==o&&t.addForecastEnd(e,o),t.addMinutes(e,r),t.endNextHourForecastData(e)}};class Ot{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsReservedProduct(t,e){return (e||new Ot).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsReservedProduct(t,e){return t.setPosition(t.position()+4),(e||new Ot).__init(t.readInt32(t.position())+t.position(),t)}static startReservedProduct(t){t.startObject(0);}static endReservedProduct(t){return t.endObject()}static createReservedProduct(t){return Ot.startReservedProduct(t),Ot.endReservedProduct(t)}}let Rt=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeather(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsWeather(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}airQuality(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new c).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}currentWeather(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new it).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastDaily(t){const e=this.bb.__offset(this.bb_pos,8);return e?(t||new ot).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastHourly(t){const e=this.bb.__offset(this.bb_pos,10);return e?(t||new It).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastNextHour(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new At).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}news(t){const e=this.bb.__offset(this.bb_pos,14);return e?(t||new St).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}weatherAlerts(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new B).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}weatherChanges(t){const e=this.bb.__offset(this.bb_pos,18);return e?(t||new Y).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}historicalComparisons(t){const e=this.bb.__offset(this.bb_pos,20);return e?(t||new R).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}locationInfo(t){const e=this.bb.__offset(this.bb_pos,22);return e?(t||new L).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}marineForecast(t){const e=this.bb.__offset(this.bb_pos,24);return e?(t||new U).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}tideEvents(t){const e=this.bb.__offset(this.bb_pos,26);return e?(t||new w).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastPeriodic(t){const e=this.bb.__offset(this.bb_pos,28);return e?(t||new lt).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}reserved13(t){const e=this.bb.__offset(this.bb_pos,30);return e?(t||new Ot).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}dataNotice(t){const e=this.bb.__offset(this.bb_pos,32);return e?(t||new I).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastHighlights(t){const e=this.bb.__offset(this.bb_pos,34);return e?(t||new j).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startWeather(t){t.startObject(16);}static addAirQuality(t,e){t.addFieldOffset(0,e,0);}static addCurrentWeather(t,e){t.addFieldOffset(1,e,0);}static addForecastDaily(t,e){t.addFieldOffset(2,e,0);}static addForecastHourly(t,e){t.addFieldOffset(3,e,0);}static addForecastNextHour(t,e){t.addFieldOffset(4,e,0);}static addNews(t,e){t.addFieldOffset(5,e,0);}static addWeatherAlerts(t,e){t.addFieldOffset(6,e,0);}static addWeatherChanges(t,e){t.addFieldOffset(7,e,0);}static addHistoricalComparisons(t,e){t.addFieldOffset(8,e,0);}static addLocationInfo(t,e){t.addFieldOffset(9,e,0);}static addMarineForecast(t,e){t.addFieldOffset(10,e,0);}static addTideEvents(t,e){t.addFieldOffset(11,e,0);}static addForecastPeriodic(t,e){t.addFieldOffset(12,e,0);}static addReserved13(t,e){t.addFieldOffset(13,e,0);}static addDataNotice(t,e){t.addFieldOffset(14,e,0);}static addForecastHighlights(t,e){t.addFieldOffset(15,e,0);}static endWeather(t){return t.endObject()}static finishWeatherBuffer(t,e){t.finish(e);}static finishSizePrefixedWeatherBuffer(t,e){t.finish(e,void 0,true);}};var Ft;!function(t){t[t.MILES_PER_HOUR=0]="MILES_PER_HOUR",t[t.KILOMETERS_PER_HOUR=1]="KILOMETERS_PER_HOUR",t[t.METERS_PER_SEC=2]="METERS_PER_SEC",t[t.BEAUFORT=3]="BEAUFORT",t[t.KNOTS=4]="KNOTS";}(Ft||(Ft={}));var Nt,Pt;!function(t){t[t.CLEAR=0]="CLEAR",t[t.START=1]="START",t[t.STOP=2]="STOP",t[t.START_STOP=3]="START_STOP",t[t.STOP_START=4]="STOP_START",t[t.CONSTANT=5]="CONSTANT";}(Nt||(Nt={})),function(t){t[t.NORMAL=0]="NORMAL",t[t.LOW=1]="LOW",t[t.HIGH=2]="HIGH";}(Pt||(Pt={}));let gt=class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsMonthWeatherStatistics(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsMonthWeatherStatistics(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}month(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readInt8(this.bb_pos+t):0}temperature(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new M).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitation(t){const e=this.bb.__offset(this.bb_pos,8);return e?(t||new rt).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startMonthWeatherStatistics(t){t.startObject(3);}static addMonth(t,e){t.addFieldInt8(0,e,0);}static addTemperature(t,e){t.addFieldOffset(1,e,0);}static addPrecipitation(t,e){t.addFieldOffset(2,e,0);}static endMonthWeatherStatistics(t){return t.endObject()}};var Ct,vt,Ut,Dt,Lt,Mt,Wt,wt,Ht;!function(t){t[t.FIRST_AT=0]="FIRST_AT",t[t.SECOND_AT=1]="SECOND_AT";}(Ct||(Ct={})),function(t){t[t.NOT_AVAILABLE=0]="NOT_AVAILABLE",t[t.C6H6=1]="C6H6",t[t.NH3=2]="NH3",t[t.NMHC=3]="NMHC",t[t.NO=4]="NO",t[t.NO2=5]="NO2",t[t.NOX=6]="NOX",t[t.OZONE=7]="OZONE",t[t.PM2_5=8]="PM2_5",t[t.SO2=9]="SO2",t[t.PM10=10]="PM10",t[t.CO=11]="CO",t[t.TRS=12]="TRS";}(vt||(vt={})),function(t){t[t.NONE=0]="NONE",t[t.SHELTER=1]="SHELTER",t[t.EVACUATE=2]="EVACUATE",t[t.PREPARE=3]="PREPARE",t[t.EXECUTE=4]="EXECUTE",t[t.AVOID=5]="AVOID",t[t.MONITOR=6]="MONITOR",t[t.ASSESS=7]="ASSESS",t[t.ALL_CLEAR=8]="ALL_CLEAR";}(Ut||(Ut={})),function(t){t[t.APPLE_INTERNAL=0]="APPLE_INTERNAL",t[t.MODELED=1]="MODELED",t[t.STATION=2]="STATION";}(Dt||(Dt={})),function(t){t[t.DATE_TIME=0]="DATE_TIME",t[t.DISTANCE=1]="DISTANCE",t[t.INDEX=2]="INDEX",t[t.PERCENTAGE=3]="PERCENTAGE",t[t.PRECIPITATION_AMT=4]="PRECIPITATION_AMT",t[t.PRECIPITATION_RATE=5]="PRECIPITATION_RATE",t[t.TEMPERATURE=6]="TEMPERATURE",t[t.WIND_SPEED=7]="WIND_SPEED",t[t.AIR_PRESSURE=8]="AIR_PRESSURE",t[t.MOON_PHASE=9]="MOON_PHASE",t[t.SNOW_AMT=10]="SNOW_AMT",t[t.SNOW_RATE=11]="SNOW_RATE",t[t.STRING=12]="STRING",t[t.TEMPERATURE_DELTA=13]="TEMPERATURE_DELTA",t[t.VISIBILITY_DISTANCE=14]="VISIBILITY_DISTANCE",t[t.WIND_DIRECTION=15]="WIND_DIRECTION",t[t.DAY_OFFSET=16]="DAY_OFFSET",t[t.DAY_TIME_OF_DAY=17]="DAY_TIME_OF_DAY";}(Lt||(Lt={}));class Vt{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsStatementParameter(t,e){return (e||new Vt).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsStatementParameter(t,e){return t.setPosition(t.position()+4),(e||new Vt).__init(t.readInt32(t.position())+t.position(),t)}floatValue(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}intValue(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readInt32(this.bb_pos+t):0}type(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):Lt.DATE_TIME}static startStatementParameter(t){t.startObject(3);}static addFloatValue(t,e){t.addFieldFloat32(0,e,0);}static addIntValue(t,e){t.addFieldInt32(1,e,0);}static addType(t,e){t.addFieldInt8(2,e,Lt.DATE_TIME);}static endStatementParameter(t){return t.endObject()}static createStatementParameter(t,e,i,s){return Vt.startStatementParameter(t),Vt.addFloatValue(t,e),Vt.addIntValue(t,i),Vt.addType(t,s),Vt.endStatementParameter(t)}}!function(t){t[t.AIR_QUALITY=0]="AIR_QUALITY",t[t.CLOUD_COVER=1]="CLOUD_COVER",t[t.HUMIDITY=2]="HUMIDITY",t[t.PRECIPITATION=3]="PRECIPITATION",t[t.TEMPERATURE=4]="TEMPERATURE",t[t.UV=5]="UV",t[t.WIND=6]="WIND",t[t.LIGHTNING=7]="LIGHTNING",t[t.MOON=8]="MOON",t[t.STORM=9]="STORM",t[t.SUN=10]="SUN",t[t.TRENDS=11]="TRENDS",t[t.VISIBILITY=12]="VISIBILITY",t[t.FEELS_LIKE_TEMPERATURE=13]="FEELS_LIKE_TEMPERATURE",t[t.TIDE=14]="TIDE",t[t.MARINE=15]="MARINE",t[t.SNOW=16]="SNOW";}(Mt||(Mt={})),function(t){t[t.LOW=0]="LOW",t[t.HIGH=1]="HIGH";}(Wt||(Wt={})),function(t){t[t.ALL_DAY=0]="ALL_DAY",t[t.WITHIN_DAY=1]="WITHIN_DAY",t[t.MORNING=2]="MORNING",t[t.EARLY_MORNING=3]="EARLY_MORNING",t[t.LATE_MORNING=4]="LATE_MORNING",t[t.MID_DAY=5]="MID_DAY",t[t.AFTERNOON=6]="AFTERNOON",t[t.EARLY_AFTERNOON=7]="EARLY_AFTERNOON",t[t.LATE_AFTERNOON=8]="LATE_AFTERNOON",t[t.EVENING=9]="EVENING",t[t.NIGHT=10]="NIGHT",t[t.OVERNIGHT=11]="OVERNIGHT";}(wt||(wt={})),function(t){t[t.PARTS_PER_BILLION=0]="PARTS_PER_BILLION",t[t.MICROGRAMS_PER_CUBIC_METER=1]="MICROGRAMS_PER_CUBIC_METER";}(Ht||(Ht={}));class xt{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherStatement(t,e){return (e||new xt).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherStatement(t,e){return t.setPosition(t.position()+4),(e||new xt).__init(t.readInt32(t.position())+t.position(),t)}conditions(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionsLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionsArray(){const t=this.bb.__offset(this.bb_pos,4);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}statementTemplate(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}startTime(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint32(this.bb_pos+t):0}parameters(t,e){const i=this.bb.__offset(this.bb_pos,12);return i?(e||new Vt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}parametersLength(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.__vector_len(this.bb_pos+t):0}statementText(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}static startWeatherStatement(t){t.startObject(6);}static addConditions(t,e){t.addFieldOffset(0,e,0);}static createConditionsVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionsVector(t,e){t.startVector(1,e,1);}static addStatementTemplate(t,e){t.addFieldInt32(1,e,0);}static addStartTime(t,e){t.addFieldInt32(2,e,0);}static addEndTime(t,e){t.addFieldInt32(3,e,0);}static addParameters(t,e){t.addFieldOffset(4,e,0);}static createParametersVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startParametersVector(t,e){t.startVector(4,e,4);}static addStatementText(t,e){t.addFieldOffset(5,e,0);}static endWeatherStatement(t){return t.endObject()}static createWeatherStatement(t,e,i,s,n,a,o){return xt.startWeatherStatement(t),xt.addConditions(t,e),xt.addStatementTemplate(t,i),xt.addStartTime(t,s),xt.addEndTime(t,n),xt.addParameters(t,a),xt.addStatementText(t,o),xt.endWeatherStatement(t)}}class Bt{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherOutlook(t,e){return (e||new Bt).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherOutlook(t,e){return t.setPosition(t.position()+4),(e||new Bt).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}outlookStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}outlookEnd(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}statements(t,e){const i=this.bb.__offset(this.bb_pos,10);return i?(e||new xt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}statementsLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}notableConditions(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}notableConditionsLength(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.__vector_len(this.bb_pos+t):0}notableConditionsArray(){const t=this.bb.__offset(this.bb_pos,12);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}summarizationPrompt(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}modelParameters(t,e){const i=this.bb.__offset(this.bb_pos,16);return i?this.bb.__string(this.bb.__vector(this.bb_pos+i)+4*t,e):null}modelParametersLength(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.__vector_len(this.bb_pos+t):0}promptId(t){const e=this.bb.__offset(this.bb_pos,18);return e?this.bb.__string(this.bb_pos+e,t):null}outlookVersion(t){const e=this.bb.__offset(this.bb_pos,20);return e?this.bb.__string(this.bb_pos+e,t):null}static startWeatherOutlook(t){t.startObject(9);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addOutlookStart(t,e){t.addFieldInt32(1,e,0);}static addOutlookEnd(t,e){t.addFieldInt32(2,e,0);}static addStatements(t,e){t.addFieldOffset(3,e,0);}static createStatementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startStatementsVector(t,e){t.startVector(4,e,4);}static addNotableConditions(t,e){t.addFieldOffset(4,e,0);}static createNotableConditionsVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startNotableConditionsVector(t,e){t.startVector(1,e,1);}static addSummarizationPrompt(t,e){t.addFieldOffset(5,e,0);}static addModelParameters(t,e){t.addFieldOffset(6,e,0);}static createModelParametersVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startModelParametersVector(t,e){t.startVector(4,e,4);}static addPromptId(t,e){t.addFieldOffset(7,e,0);}static addOutlookVersion(t,e){t.addFieldOffset(8,e,0);}static endWeatherOutlook(t){return t.endObject()}static createWeatherOutlook(t,e,i,s,n,a,o,r,b,d){return Bt.startWeatherOutlook(t),Bt.addMetadata(t,e),Bt.addOutlookStart(t,i),Bt.addOutlookEnd(t,s),Bt.addStatements(t,n),Bt.addNotableConditions(t,a),Bt.addSummarizationPrompt(t,o),Bt.addModelParameters(t,r),Bt.addPromptId(t,b),Bt.addOutlookVersion(t,d),Bt.endWeatherOutlook(t)}}var Yt={enums:{Certainty:{type:"ubyte",values:{UNKNOWN:0,OBSERVED:1,LIKELY:2,POSSIBLE:3,UNLIKELY:4}},ComparisonTrend:{type:"ubyte",values:{UNKNOWN:0,MUCH_WORSE:1,WORSE:2,SAME:3,BETTER:4,MUCH_BETTER:5}},Severity:{type:"ubyte",values:{UNKNOWN:0,EXTREME:1,SEVERE:2,MODERATE:3,MINOR:4}},SignificanceType:{type:"ubyte",values:{UNKNOWN:0,WATCH:1,BULLETIN:2,EMERGENCY:3,EXTREME:4,FORECAST:5,LOCAL_ALERTS:6,MESSAGE:7,OUTLOOK:8,REPORT:9,STATEMENT:10,WARNING:11,ADVISORY:12}},Urgency:{type:"ubyte",values:{UNKNOWN:0,IMMEDIATE:1,EXPECTED:2,FUTURE:3,PAST:4}},ForecastSummaryContext:{type:"ubyte",values:{CONDITONS_OUTLOOK:0,OUTDOOR_SAFETY:1}},WeatherHighlightParameterType:{type:"ubyte",values:{DAY:0,HOUR:1,TIME_OF_DAY:2,DAY_TIME_OF_DAY:3,AIR_PRESSURE:4,DISTANCE:5,INDEX:6,MOON_PHASE:7,PERCENTAGE:8,PRECIPITATION_AMOUNT:9,PRECIPITATION_RATE:10,SNOW_AMOUNT:11,SNOW_RATE:12,TEMPERATURE:13,VISIBILITY_DISTANCE:14,WIND_DIRECTION:15,WIND_SPEED:16}},SourceType:{type:"ubyte",values:{APPLE_INTERNAL:0,MODELED:1,STATION:2}},PollutantType:{type:"ubyte",values:{NOT_AVAILABLE:0,C6H6:1,NH3:2,NMHC:3,NO:4,NO2:5,NOX:6,OZONE:7,PM2_5:8,SO2:9,PM10:10,CO:11,TRS:12}},UnitType:{type:"ubyte",values:{PARTS_PER_BILLION:0,MICROGRAMS_PER_CUBIC_METER:1}},WeatherCondition:{type:"ubyte",values:{CLEAR:0,BLIZZARD:1,BLOWING_DUST:2,BLOWING_SNOW:3,BREEZY:4,CLOUDY:5,DRIZZLE:6,FLURRIES:7,FOGGY:8,FREEZING_DRIZZLE:9,FREEZING_RAIN:10,FRIGID:11,HAIL:12,HAZE:13,HEAVY_RAIN:14,HEAVY_SNOW:15,HOT:16,HURRICANE:17,ISOLATED_THUNDERSTORMS:18,MOSTLY_CLEAR:19,MOSTLY_CLOUDY:20,PARTLY_CLOUDY:21,RAIN:22,SCATTERED_THUNDERSTORMS:23,SLEET:24,SMOKY:25,SNOW:26,STRONG_STORMS:27,SUN_FLURRIES:28,SUN_SHOWERS:29,THUNDERSTORMS:30,TROPICAL_STORM:31,WINDY:32,WINTRY_MIX:33,ISOLATED_SHOWERS:34,SCATTERED_SHOWERS:35,ISOLATED_SNOW_SHOWERS:36,SCATTERED_SNOW_SHOWERS:37}},ConditionType:{type:"ubyte",values:{CLEAR:0,HAIL:1,POSSIBLE_HAIL:2,SLEET:3,POSSIBLE_SLEET:4,HEAVY_RAIN:5,RAIN:6,DRIZZLE:7,POSSIBLE_DRIZZLE:8,HEAVY_SNOW:9,SNOW:10,FLURRIES:11,POSSIBLE_FLURRIES:12}},ForecastToken:{type:"ubyte",values:{CLEAR:0,START:1,STOP:2,START_STOP:3,STOP_START:4,CONSTANT:5}},PrecipitationType:{type:"ubyte",values:{CLEAR:0,RAIN:1,SNOW:2,SLEET:3,HAIL:4,PRECIPITATION:5,MIXED:6}},PressureTrend:{type:"ubyte",values:{RISING:0,FALLING:1,STEADY:2}},ParameterType:{type:"ubyte",values:{FIRST_AT:0,SECOND_AT:1}},MoonPhase:{type:"ubyte",values:{NEW:0,WAXING_CRESCENT:1,FIRST_QUARTER:2,WAXING_GIBBOUS:3,FULL:4,WANING_GIBBOUS:5,THIRD_QUARTER:6,WANING_CRESCENT:7}},PlacementType:{type:"ubyte",values:{AIR_PRESSURE_DETAILS:0,AIR_QUALITY_DETAILS:1,HUMIDITY_DETAILS:2,MOON_DETAILS:3,PRECIPITATION_DETAILS:4,PRECIPITATION_TREND_DETAIL:5,SEVERE_WEATHER:6,SUNRISE_SUNSET_DETAILS:7,TEMPERATURE_DETAILS:8,TEMPERATURE_FEELS_LIKE_DETAILS:9,TEMPERATURE_TREND_DETAIL:10,TRENDS:11,UV_DETAILS:12,VISIBILITY_DETAILS:13,WIND_DETAILS:14}},Direction:{type:"ubyte",values:{STEADY:0,INC:1,DEC:2}},Deviation:{type:"ubyte",values:{MUCH_HIGHER:0,HIGHER:1,NORMAL:2,LOWER:3,MUCH_LOWER:4}},ComparisonType:{type:"ubyte",values:{TEMPERATURE_MIN:0,TEMPERATURE_MAX:1,PRECIPITATION:2,SNOW:3,UVI:4}},ImportanceType:{type:"ubyte",values:{NORMAL:0,LOW:1,HIGH:2}},ResponseType:{type:"ubyte",values:{NONE:0,SHELTER:1,EVACUATE:2,PREPARE:3,EXECUTE:4,AVOID:5,MONITOR:6,ASSESS:7,ALL_CLEAR:8}},BaselineType:{type:"ubyte",values:{MEAN:0}},DistanceUnits:{type:"ubyte",values:{IMPERIAL:0,METRIC:1}},PrecipitationUnits:{type:"ubyte",values:{INCHES:0,METRIC:1}},PressureUnits:{type:"ubyte",values:{MILLIBAR:0,IN_HG:1,MM_HG:2,HECTOPASCALS:3,KILOPASCALS:4}},StatementParameterType:{type:"ubyte",values:{DATE_TIME:0,DISTANCE:1,INDEX:2,PERCENTAGE:3,PRECIPITATION_AMT:4,PRECIPITATION_RATE:5,TEMPERATURE:6,WIND_SPEED:7,AIR_PRESSURE:8,MOON_PHASE:9,SNOW_AMT:10,SNOW_RATE:11,STRING:12,TEMPERATURE_DELTA:13,VISIBILITY_DISTANCE:14,WIND_DIRECTION:15,DAY_OFFSET:16,DAY_TIME_OF_DAY:17}},SummaryWeatherCondition:{type:"ubyte",values:{AIR_QUALITY:0,CLOUD_COVER:1,HUMIDITY:2,PRECIPITATION:3,TEMPERATURE:4,UV:5,WIND:6,LIGHTNING:7,MOON:8,STORM:9,SUN:10,TRENDS:11,VISIBILITY:12,FEELS_LIKE_TEMPERATURE:13,TIDE:14,MARINE:15,SNOW:16}},TemperatureUnits:{type:"ubyte",values:{CELSIUS:0,FAHRENHEIT:1}},TideEventType:{type:"ubyte",values:{LOW:0,HIGH:1}},TimeOfDay:{type:"ubyte",values:{ALL_DAY:0,WITHIN_DAY:1,MORNING:2,EARLY_MORNING:3,LATE_MORNING:4,MID_DAY:5,AFTERNOON:6,EARLY_AFTERNOON:7,LATE_AFTERNOON:8,EVENING:9,NIGHT:10,OVERNIGHT:11}},WindUnits:{type:"ubyte",values:{MILES_PER_HOUR:0,KILOMETERS_PER_HOUR:1,METERS_PER_SEC:2,BEAUFORT:3,KNOTS:4}}},tables:{ForecastMinute:[{name:"startTime",type:"uint"},{name:"precipitationChance",type:"byte"},{name:"precipitationIntensity",type:"float"},{name:"perceivedPrecipitationIntensity",type:"float"}],UUID:[{name:"bytes",type:"ubyte",vector:true}],AirQuality:[{name:"metadata",type:"Metadata"},{name:"categoryIndex",type:"ubyte"},{name:"index",type:"ushort"},{name:"isSignificant",type:"bool"},{name:"pollutants",type:"Pollutant",vector:true},{name:"previousDayComparison",type:"ComparisonTrend"},{name:"primaryPollutant",type:"PollutantType"},{name:"scale",type:"string"}],Article:[{name:"id",type:"string"},{name:"supportedStorefronts",type:"string",vector:true},{name:"alertIds",type:"UUID",vector:true},{name:"phenomena",type:"string",vector:true},{name:"headlineOverride",type:"string"},{name:"locale",type:"string"},{name:"cta",type:"CallToAction"}],CallToAction:[{name:"label",type:"string"},{name:"url",type:"string"}],Condition:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint",optional:true},{name:"forecastToken",type:"ForecastToken"},{name:"beginCondition",type:"ConditionType"},{name:"endCondition",type:"ConditionType"},{name:"parameters",type:"Parameter",vector:true}],DataNotice:[{name:"title",type:"string"},{name:"subtitle",type:"string"},{name:"symbolName",type:"string"},{name:"learnMoreUrl",type:"string"},{name:"noticeId",type:"string"}],EventText:[{name:"language",type:"string"},{name:"message",type:"string"}],HistoricalComparison:[{name:"condition",type:"ComparisonType"},{name:"currentValue",type:"float"},{name:"baselineValue",type:"float"},{name:"deviation",type:"Deviation"},{name:"baselineType",type:"BaselineType"},{name:"baselineStartDate",type:"uint"}],HistoricalComparisons:[{name:"metadata",type:"Metadata"},{name:"comparisons",type:"HistoricalComparison",vector:true}],HourMarineConditions:[{name:"date",type:"uint"},{name:"primarySwell",type:"Swell"},{name:"waterTemperature",type:"float"}],HourTide:[{name:"date",type:"uint"},{name:"height",type:"float"}],HourlyMarineConditions:[{name:"metadata",type:"Metadata"},{name:"hours",type:"HourMarineConditions",vector:true},{name:"closestWaterLocation",type:"Location"}],Location:[{name:"latitude",type:"float"},{name:"longitude",type:"float"}],LocationInfo:[{name:"metadata",type:"Metadata"},{name:"preciseName",type:"string"},{name:"countryCode",type:"string"},{name:"timeZone",type:"string"},{name:"primaryName",type:"string"},{name:"secondaryName",type:"string"}],Metadata:[{name:"attributionUrl",type:"string"},{name:"expireTime",type:"uint"},{name:"language",type:"string"},{name:"latitude",type:"float"},{name:"longitude",type:"float"},{name:"providerLogo",type:"string"},{name:"providerName",type:"string"},{name:"readTime",type:"uint"},{name:"reportedTime",type:"uint",optional:true},{name:"temporarilyUnavailable",type:"bool"},{name:"sourceType",type:"SourceType"}],Parameter:[{name:"type",type:"ParameterType"},{name:"date",type:"uint"}],Pollutant:[{name:"pollutantType",type:"PollutantType"},{name:"amount",type:"float"},{name:"units",type:"UnitType"}],Swell:[{name:"height",type:"float"},{name:"direction",type:"float"},{name:"timeIntervalSeconds",type:"ubyte"}],TideEvent:[{name:"date",type:"uint"},{name:"height",type:"float"},{name:"eventType",type:"TideEventType"}],TideEvents:[{name:"metadata",type:"Metadata"},{name:"events",type:"TideEvent",vector:true},{name:"hours",type:"HourTide",vector:true},{name:"tideStationName",type:"string"},{name:"closestWaterLocation",type:"Location"}],TrendDeviation:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"maxTemperatureChange",type:"Direction"},{name:"minTemperatureChange",type:"Direction"},{name:"dayPrecipitationChange",type:"Direction"},{name:"nightPrecipitationChange",type:"Direction"}],WeatherAlertCollectionData:[{name:"metadata",type:"Metadata"},{name:"detailsUrl",type:"string"},{name:"alerts",type:"WeatherAlertSummary",vector:true}],WeatherAlertSummary:[{name:"id",type:"UUID"},{name:"areaId",type:"string"},{name:"areaName",type:"string"},{name:"attributionUrl",type:"string"},{name:"countryCode",type:"string"},{name:"description",type:"string"},{name:"token",type:"string"},{name:"effectiveTime",type:"uint"},{name:"expireTime",type:"uint"},{name:"issuedTime",type:"uint"},{name:"eventOnsetTime",type:"uint",optional:true},{name:"eventEndTime",type:"uint",optional:true},{name:"detailsUrl",type:"string"},{name:"phenomenon",type:"string"},{name:"severity",type:"Severity"},{name:"significance",type:"SignificanceType"},{name:"source",type:"string"},{name:"eventSource",type:"string"},{name:"urgency",type:"Urgency"},{name:"certainty",type:"Certainty"},{name:"importance",type:"ImportanceType"},{name:"responses",type:"ResponseType",vector:true},{name:"area",type:"string"},{name:"eventTexts",type:"EventText",vector:true}],WeatherChanges:[{name:"metadata",type:"Metadata"},{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"changes",type:"TrendDeviation",vector:true}],WeatherHighlights:[{name:"metadata",type:"Metadata"},{name:"locale",type:"string"},{name:"tempUnits",type:"TemperatureUnits"},{name:"windUnits",type:"WindUnits"},{name:"precipUnits",type:"PrecipitationUnits"},{name:"distanceUnits",type:"DistanceUnits"},{name:"pressureUnits",type:"PressureUnits"},{name:"statements",type:"WeatherHighlightsStatement",vector:true},{name:"highlightsVersion",type:"string"}],WeatherHighlightsStatement:[{name:"statementText",type:"string"},{name:"symbolNames",type:"string",vector:true},{name:"conditions",type:"SummaryWeatherCondition",vector:true},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"},{name:"detailsUrl",type:"string"},{name:"originalStatements",type:"string",vector:true},{name:"statementReasons",type:"string",vector:true},{name:"priority",type:"float"}],Quantiles:[{name:"p10",type:"float"},{name:"p50",type:"float"},{name:"p90",type:"float"}],Range:[{name:"min",type:"float"},{name:"max",type:"float"}],HourlyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"hours",type:"HourOfYearWeatherStatistics",vector:true}],HourOfYearWeatherStatistics:[{name:"hourOfYear",type:"short"},{name:"temperature",type:"Quantiles"}],DailySummary:[{name:"metadata",type:"Metadata"},{name:"startDate",type:"uint"},{name:"endDate",type:"uint"},{name:"days",type:"DaySummary",vector:true}],DaySummary:[{name:"date",type:"uint"},{name:"temperatureMin",type:"float"},{name:"temperatureMax",type:"float"},{name:"precipitationAmount",type:"float"},{name:"snowfallAmount",type:"float"}],ForecastSummary:[{name:"createdAt",type:"uint"},{name:"statements",type:"ForecastSummaryStatement",vector:true}],ForecastSummaryStatement:[{name:"statementText",type:"string"},{name:"conditions",type:"SummaryWeatherCondition",vector:true},{name:"symbolNames",type:"string",vector:true}],WeatherHighlightsResponse:[{name:"statements",type:"WeatherHighlightsResponseStatement",vector:true},{name:"highlightsVersion",type:"string"},{name:"expirationTime",type:"uint"}],WeatherHighlightsResponseStatement:[{name:"token",type:"string"},{name:"symbolNames",type:"string",vector:true},{name:"conditions",type:"SummaryWeatherCondition",vector:true},{name:"parameters",type:"WeatherHighlightsResponseParameter",vector:true},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"}],WeatherHighlightsResponseParameter:[{name:"token",type:"string"},{name:"value",type:"float"},{name:"type",type:"WeatherHighlightParameterType"}],Weather:[{name:"airQuality",type:"AirQuality"},{name:"currentWeather",type:"CurrentWeatherData"},{name:"forecastDaily",type:"DailyForecastData"},{name:"forecastHourly",type:"HourlyForecastData"},{name:"forecastNextHour",type:"NextHourForecastData"},{name:"news",type:"News"},{name:"weatherAlerts",type:"WeatherAlertCollectionData"},{name:"weatherChanges",type:"WeatherChanges"},{name:"historicalComparisons",type:"HistoricalComparisons"},{name:"locationInfo",type:"LocationInfo"},{name:"marineForecast",type:"HourlyMarineConditions"},{name:"tideEvents",type:"TideEvents"},{name:"forecastPeriodic",type:"ForecastPeriodic"},{name:"reserved13",type:"ReservedProduct"},{name:"dataNotice",type:"DataNotice"},{name:"forecastHighlights",type:"WeatherHighlights"}],ReservedProduct:[],CurrentWeatherData:[{name:"metadata",type:"Metadata"},{name:"asOf",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"conditionCode",type:"WeatherCondition"},{name:"daylight",type:"bool"},{name:"humidity",type:"byte"},{name:"perceivedPrecipitationIntensity",type:"float"},{name:"precipitationAmount1h",type:"float"},{name:"precipitationAmount6h",type:"float"},{name:"precipitationAmount24h",type:"float"},{name:"precipitationAmountNext1h",type:"float"},{name:"precipitationAmountNext6h",type:"float"},{name:"precipitationAmountNext24h",type:"float"},{name:"precipitationAmountNext1hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationAmountNext6hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationAmountNext24hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationAmountPrevious1hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationAmountPrevious6hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationAmountPrevious24hByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationIntensity",type:"float"},{name:"pressure",type:"float"},{name:"pressureTrend",type:"PressureTrend"},{name:"snowfallAmount1h",type:"float"},{name:"snowfallAmount6h",type:"float"},{name:"snowfallAmount24h",type:"float"},{name:"snowfallAmountNext1h",type:"float"},{name:"snowfallAmountNext6h",type:"float"},{name:"snowfallAmountNext24h",type:"float"},{name:"temperature",type:"float"},{name:"temperatureApparent",type:"float"},{name:"reserved0",type:"float",optional:true},{name:"temperatureDewPoint",type:"float"},{name:"uvIndex",type:"ubyte"},{name:"visibility",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGust",type:"float"},{name:"windSpeed",type:"float"}],DailyForecastData:[{name:"metadata",type:"Metadata"},{name:"days",type:"DayWeatherConditions",vector:true}],HourlyForecastData:[{name:"metadata",type:"Metadata"},{name:"hours",type:"HourWeatherConditions",vector:true}],NextHourForecastData:[{name:"metadata",type:"Metadata"},{name:"condition",type:"Condition",vector:true},{name:"summary",type:"ForecastPeriodSummary",vector:true},{name:"forecastStart",type:"uint",optional:true},{name:"forecastEnd",type:"uint",optional:true},{name:"minutes",type:"ForecastMinute",vector:true}],ForecastPeriodSummary:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint",optional:true},{name:"condition",type:"PrecipitationType"},{name:"precipitationChance",type:"byte"},{name:"precipitationIntensity",type:"float"}],News:[{name:"metadata",type:"Metadata"},{name:"placements",type:"Placement",vector:true}],ForecastPeriodic:[{name:"metadata",type:"Metadata"},{name:"forecasts",type:"PeriodicForecast",vector:true}],PrecipitationAmountByType:[{name:"precipitationType",type:"PrecipitationType"},{name:"expected",type:"float"},{name:"minimumSnow",type:"float"},{name:"maximumSnow",type:"float"},{name:"expectedSnow",type:"float"}],DayWeatherConditions:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"conditionCode",type:"WeatherCondition"},{name:"humidityMax",type:"byte"},{name:"humidityMin",type:"byte"},{name:"maxUvIndex",type:"ubyte"},{name:"moonPhase",type:"MoonPhase"},{name:"moonrise",type:"uint",optional:true},{name:"moonset",type:"uint",optional:true},{name:"precipitationAmount",type:"float"},{name:"precipitationAmountByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType"},{name:"snowfallAmount",type:"float"},{name:"solarMidnight",type:"uint",optional:true},{name:"solarNoon",type:"uint",optional:true},{name:"sunrise",type:"uint",optional:true},{name:"sunriseCivil",type:"uint",optional:true},{name:"sunriseNautical",type:"uint",optional:true},{name:"sunriseAstronomical",type:"uint",optional:true},{name:"sunset",type:"uint",optional:true},{name:"sunsetCivil",type:"uint",optional:true},{name:"sunsetNautical",type:"uint",optional:true},{name:"sunsetAstronomical",type:"uint",optional:true},{name:"temperatureMax",type:"float"},{name:"temperatureMaxTime",type:"uint",optional:true},{name:"temperatureMin",type:"float"},{name:"temperatureMinTime",type:"uint",optional:true},{name:"windGustSpeedMax",type:"float"},{name:"windSpeedAvg",type:"float"},{name:"windSpeedMax",type:"float"},{name:"visibilityMax",type:"float"},{name:"visibilityMin",type:"float"},{name:"daytimeForecast",type:"DayPartForecast"},{name:"overnightForecast",type:"DayPartForecast"},{name:"restOfDayForecast",type:"DayPartForecast"}],DayPartForecast:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"conditionCode",type:"WeatherCondition"},{name:"humidity",type:"byte"},{name:"humidityMax",type:"byte"},{name:"humidityMin",type:"byte"},{name:"precipitationAmount",type:"float"},{name:"precipitationAmountByType",type:"PrecipitationAmountByType",vector:true},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType"},{name:"snowfallAmount",type:"float"},{name:"temperatureMax",type:"float"},{name:"temperatureMin",type:"float"},{name:"visibilityMax",type:"float"},{name:"visibilityMin",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGustSpeedMax",type:"float"},{name:"windSpeed",type:"float"},{name:"windSpeedMax",type:"float"},{name:"precipitationIntensityMax",type:"float"},{name:"perceivedPrecipitationIntensityMax",type:"float"},{name:"uvIndexMin",type:"ubyte"},{name:"uvIndexMax",type:"ubyte"},{name:"temperatureApparentMin",type:"float"},{name:"temperatureApparentMax",type:"float"},{name:"daylight",type:"bool"}],HourWeatherConditions:[{name:"forecastStart",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"conditionCode",type:"WeatherCondition"},{name:"daylight",type:"bool"},{name:"humidity",type:"byte"},{name:"perceivedPrecipitationIntensity",type:"float"},{name:"precipitationAmount",type:"float"},{name:"precipitationIntensity",type:"float"},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType"},{name:"pressure",type:"float"},{name:"pressureTrend",type:"PressureTrend"},{name:"snowfallIntensity",type:"float"},{name:"snowfallAmount",type:"float"},{name:"temperature",type:"float"},{name:"temperatureApparent",type:"float"},{name:"reserved0",type:"float",optional:true},{name:"temperatureDewPoint",type:"float"},{name:"uvIndex",type:"ubyte"},{name:"visibility",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGust",type:"float"},{name:"windSpeed",type:"float"}],Placement:[{name:"priority",type:"ubyte"},{name:"articles",type:"Article",vector:true},{name:"placement",type:"PlacementType"}],DailyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"days",type:"DayOfYearWeatherStatistics",vector:true}],DayOfYearWeatherStatistics:[{name:"dayOfYear",type:"short"},{name:"temperature",type:"Range"},{name:"precipitation",type:"PrecipitationAmount"}],ForecastSummaryRequest:[{name:"weather",type:"Weather"},{name:"latitude",type:"float"},{name:"longitude",type:"float"},{name:"summaryContext",type:"ForecastSummaryContext",vector:true},{name:"summaryTimePeriod",type:"TimePeriod"},{name:"periodsOfInterest",type:"TimePeriod",vector:true},{name:"now",type:"uint",optional:true},{name:"numResults",type:"ushort"},{name:"locale",type:"string"},{name:"tempUnits",type:"TemperatureUnits"},{name:"windUnits",type:"WindUnits"},{name:"precipUnits",type:"PrecipitationUnits"},{name:"distanceUnits",type:"DistanceUnits"},{name:"pressureUnits",type:"PressureUnits"}],MonthWeatherStatistics:[{name:"month",type:"byte"},{name:"temperature",type:"Range"},{name:"precipitation",type:"PrecipitationAmount"}],MonthlyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"months",type:"MonthWeatherStatistics",vector:true}],PeriodicForecast:[{name:"periodLength",type:"ubyte"},{name:"periods",type:"DayPartForecast",vector:true}],PrecipitationAmount:[{name:"probability",type:"ubyte"},{name:"averageAmount",type:"float"},{name:"averageSnowfallAmount",type:"float"}],StatementParameter:[{name:"floatValue",type:"float"},{name:"intValue",type:"int"},{name:"type",type:"StatementParameterType"}],WeatherCollection:[{name:"elements",type:"Weather",vector:true}],WeatherOutlook:[{name:"metadata",type:"Metadata"},{name:"outlookStart",type:"uint"},{name:"outlookEnd",type:"uint"},{name:"statements",type:"WeatherStatement",vector:true},{name:"notableConditions",type:"SummaryWeatherCondition",vector:true},{name:"summarizationPrompt",type:"string"},{name:"modelParameters",type:"string",vector:true},{name:"promptId",type:"string"},{name:"outlookVersion",type:"string"}],WeatherStatement:[{name:"conditions",type:"SummaryWeatherCondition",vector:true},{name:"statementTemplate",type:"uint"},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"},{name:"parameters",type:"StatementParameter",vector:true},{name:"statementText",type:"string"}]},structs:{TimePeriod:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint"}]}};const Gt=1e5,jt={byte:[1,"Int8",-128,127],ubyte:[1,"Int8",0,255],short:[2,"Int16",-32768,32767],ushort:[2,"Int16",0,65535],int:[4,"Int32",-2147483648,2147483647],uint:[4,"Int32",0,4294967295],float:[4,"Float32",-34028234663852886e22,34028234663852886e22],double:[8,"Float64",-Number.MAX_VALUE,Number.MAX_VALUE],bool:[1,"Int8",0,1]};function Kt(t,{tables:e,enums:i}){const s=Object.fromEntries(Object.entries(i).map(([t,e])=>[t,Object.fromEntries(Object.entries(e.values).map(([t,e])=>[e,t]))]));function n(i){const s=e[i];if(!s||"ReservedProduct"===i)throw new TypeError(`Unknown ${t} table ${i}`);return s}function a(e,i,s,n){const a=i+e.readUint32(i);if(i%4||a%4||a<=i||a+4>s)throw new RangeError(`Invalid ${t} ${n} reference`);return a}function o(e,s){if(i[e]){if("string"!=typeof s||!Object.hasOwn(i[e].values,s))throw new RangeError(`Unknown ${t} ${e}: ${s}`);return i[e].values[s]}if("bool"===e){if("boolean"!=typeof s)throw new TypeError(`${t} bool expected`);return Number(s)}const n=jt[e];if(!n||"number"!=typeof s||!Number.isFinite(s)||s<n[2]||s>n[3]||!["float","double"].includes(e)&&!Number.isInteger(s))throw new RangeError(`Invalid ${t} ${e}`);return s}return {decode:function(o,r,b={}){let d=0;return function o(r,_,c){if(++d>Gt||c>48)throw new RangeError(`${t} decoding budget exceeded`);const h=n(r),{length:p,p:l,objectSize:u}=function(e,i){const s=e.bb,n=e.bb_pos,a=s.bytes().length;if(n<4||n+4>a)throw new RangeError(`${t} table outside buffer`);const o=n-s.readInt32(n);if(o<0||o+4>a)throw new RangeError(`${t} vtable outside buffer`);const r=s.readUint16(o),b=s.readUint16(o+2);if(r<4||r%2||o+r>a||b<4||n+b>a)throw new RangeError(`Invalid ${t} table bounds`);if((r-4)/2>i.length)throw new RangeError(`Unrecognized ${t} fields; preserve product`);return {length:a,p:n,objectSize:b}}(_,h),f=_.bb,m={};for(const[n,r]of h.entries()){const b=f.__offset(l,4+2*n),d="TimePeriod"===r.type,h=r.vector||"string"===r.type||e[r.type],y=h?4:d?H.sizeOf():jt[i[r.type]?.type??r.type]?.[0];if(!y||b&&(b<4||b+y>u))throw new RangeError(`${t} field outside table`);if(h&&!b)continue;if(h){const s=a(f,l+b,p,r.name);if(r.vector||"string"===r.type){const n=f.readUint32(s),o=d?H.sizeOf():"string"!==r.type||r.vector?e[r.type]||"string"===r.type?4:jt[i[r.type]?.type??r.type]?.[0]:1;if(!o||s+4+n*o>p||r.vector&&n>8192)throw new RangeError(`Invalid ${t} vector/string`);if(r.vector&&(e[r.type]||"string"===r.type))for(let e=0;e<n;e++){const i=a(f,s+4+4*e,p,r.name);if("string"===r.type&&i+4+f.readUint32(i)>p)throw new RangeError(`Invalid ${t} string`)}}}const I=n=>{if(null!=n){if(d)return {startTime:n.startTime(),endTime:n.endTime()};if(e[r.type])return o(r.type,n,c+1);if(i[r.type]){const e=s[r.type][n];if(void 0===e)throw new RangeError(`Unknown ${t} ${r.type}: ${n}`);return e}if("number"==typeof n&&!Number.isFinite(n))throw new RangeError(`Non-finite ${t} value`);return n}};if(r.vector){const e=_[`${r.name}Length`]();if(m[r.name]=Array.from({length:e},(t,e)=>I(_[r.name](e))),m[r.name].some(t=>void 0===t))throw new RangeError(`Missing ${t} vector element`)}else {const t=I(_[r.name]());void 0!==t&&(m[r.name]=t);}}if("UUID"===r){if(16!==m.bytes?.length)throw new RangeError(`Invalid ${t} UUID`);if(b.uuidStrings){const t=m.bytes.map(t=>t.toString(16).padStart(2,"0")).join("");return `${t.slice(0,8)}-${t.slice(8,12)}-${t.slice(12,16)}-${t.slice(16,20)}-${t.slice(20)}`}}return m}(o,r,0)},encode:function(s,a,r){let b=0;function d(t){return H.createTimePeriod(a,o("uint",t.startTime),o("uint",t.endTime))}return function s(r,_,c){if(++b>Gt||c>48)throw new RangeError(`${t} encoding budget exceeded`);if("UUID"===r&&"string"==typeof _){const e=_.replaceAll("-","");if(!/^[0-9a-f]{32}$/i.test(e))throw new RangeError(`Invalid ${t} UUID`);_={bytes:Array.from({length:16},(t,i)=>Number.parseInt(e.slice(2*i,2*i+2),16))};}if(!_||"object"!=typeof _||Array.isArray(_))throw new TypeError(`${t} ${r} object expected`);if("UUID"===r&&16!==_.bytes?.length)throw new RangeError(`Invalid ${t} UUID`);const h=n(r),p=h.map(n=>{const r=_[n.name];if(null==r)return;const b=i=>{if(e[n.type])return s(n.type,i,c+1);if("string"!=typeof i)throw new TypeError(`${t} string expected`);return a.createString(i)};if(n.vector){if(!Array.isArray(r)||r.length>8192)throw new RangeError(`Invalid ${t} vector`);if("TimePeriod"===n.type){a.startVector(H.sizeOf(),r.length,4);for(let t=r.length-1;t>=0;t--)d(r[t]);return a.endVector()}const s=Boolean(e[n.type]||"string"===n.type),_=r.map(t=>s?b(t):o(n.type,t)),[c,h]=s?[4,"Offset"]:jt[i[n.type]?.type??n.type];a.startVector(c,_.length,c);for(let t=_.length-1;t>=0;t--)a[s?"addOffset":`write${h}`](_[t]);return a.endVector()}return "TimePeriod"===n.type?r:e[n.type]||"string"===n.type?b(r):o(n.type,r)});a.startObject(h.length);for(const[t,s]of h.entries()){const n=p[t];if(void 0!==n)if(s.vector||e[s.type]||"string"===s.type)a.addFieldOffset(t,n,0);else if("TimePeriod"===s.type)a.addFieldStruct(t,d(n),0);else {const e=jt[i[s.type]?.type??s.type][1];a[`addField${e}`](t,n,s.optional?null:0);}}return a.endObject()}(s,r,0)}}}const{decode:zt,encode:Zt}=Kt("WK2",Yt);var Qt,Xt,kt,$t,qt,Jt,te,ee,ie,se,ne,ae,oe,re,be,de,_e,ce,he,pe,le,ue,fe,me,ye,Ie,Te=Object.freeze({__proto__:null,decode:zt,encode:Zt}),Ee=Object.freeze({__proto__:null,AirQuality:c,Article:l,get BaselineType(){return Q},CallToAction:h,get Certainty(){return s},Codec:Te,Common:tt,get ComparisonTrend(){return i},get ComparisonType(){return X},Condition:f,get ConditionType(){return k},CurrentWeatherData:it,DailyForecastData:ot,DailySummary:y,DailyWeatherStatistics:class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDailyWeatherStatistics(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsDailyWeatherStatistics(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}baselineStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}days(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new bt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}daysLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startDailyWeatherStatistics(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addBaselineStart(t,e){t.addFieldInt32(1,e,0);}static addDays(t,e){t.addFieldOffset(2,e,0);}static createDaysVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startDaysVector(t,e){t.startVector(4,e,4);}static endDailyWeatherStatistics(t){return t.endObject()}static createDailyWeatherStatistics(e,i,s,n){return t.startDailyWeatherStatistics(e),t.addMetadata(e,i),t.addBaselineStart(e,s),t.addDays(e,n),t.endDailyWeatherStatistics(e)}},DataNotice:I,DayOfYearWeatherStatistics:bt,DayPartForecast:st,DaySummary:m,DayWeatherConditions:at,get Deviation(){return dt},get Direction(){return _t},get DistanceUnits(){return ct},EventText:T,ForecastMinute:E,ForecastPeriodSummary:ht,ForecastPeriodic:lt,ForecastSummary:A,get ForecastSummaryContext(){return n},ForecastSummaryRequest:class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastSummaryRequest(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsForecastSummaryRequest(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}weather(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new Rt).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}latitude(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}longitude(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}summaryContext(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}summaryContextLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}summaryContextArray(){const t=this.bb.__offset(this.bb_pos,10);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}summaryTimePeriod(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new H).__init(this.bb_pos+e,this.bb):null}periodsOfInterest(t,e){const i=this.bb.__offset(this.bb_pos,14);return i?(e||new H).__init(this.bb.__vector(this.bb_pos+i)+8*t,this.bb):null}periodsOfInterestLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}now(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint32(this.bb_pos+t):null}numResults(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint16(this.bb_pos+t):0}locale(t){const e=this.bb.__offset(this.bb_pos,20);return e?this.bb.__string(this.bb_pos+e,t):null}tempUnits(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readUint8(this.bb_pos+t):mt.CELSIUS}windUnits(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readUint8(this.bb_pos+t):Ft.MILES_PER_HOUR}precipUnits(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readUint8(this.bb_pos+t):ut.INCHES}distanceUnits(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readUint8(this.bb_pos+t):ct.IMPERIAL}pressureUnits(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readUint8(this.bb_pos+t):ft.MILLIBAR}static startForecastSummaryRequest(t){t.startObject(14);}static addWeather(t,e){t.addFieldOffset(0,e,0);}static addLatitude(t,e){t.addFieldFloat32(1,e,0);}static addLongitude(t,e){t.addFieldFloat32(2,e,0);}static addSummaryContext(t,e){t.addFieldOffset(3,e,0);}static createSummaryContextVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startSummaryContextVector(t,e){t.startVector(1,e,1);}static addSummaryTimePeriod(t,e){t.addFieldStruct(4,e,0);}static addPeriodsOfInterest(t,e){t.addFieldOffset(5,e,0);}static startPeriodsOfInterestVector(t,e){t.startVector(8,e,4);}static addNow(t,e){t.addFieldInt32(6,e,null);}static addNumResults(t,e){t.addFieldInt16(7,e,0);}static addLocale(t,e){t.addFieldOffset(8,e,0);}static addTempUnits(t,e){t.addFieldInt8(9,e,mt.CELSIUS);}static addWindUnits(t,e){t.addFieldInt8(10,e,Ft.MILES_PER_HOUR);}static addPrecipUnits(t,e){t.addFieldInt8(11,e,ut.INCHES);}static addDistanceUnits(t,e){t.addFieldInt8(12,e,ct.IMPERIAL);}static addPressureUnits(t,e){t.addFieldInt8(13,e,ft.MILLIBAR);}static endForecastSummaryRequest(t){return t.endObject()}},ForecastSummaryStatement:S,get ForecastToken(){return Nt},HistoricalComparison:O,HistoricalComparisons:R,HourMarineConditions:N,HourOfYearWeatherStatistics:g,HourTide:C,HourWeatherConditions:yt,HourlyForecastData:It,HourlyMarineConditions:U,HourlyWeatherStatistics:D,get ImportanceType(){return Pt},Location:v,LocationInfo:L,Metadata:d,MonthWeatherStatistics:gt,MonthlyWeatherStatistics:class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsMonthlyWeatherStatistics(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsMonthlyWeatherStatistics(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}baselineStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}months(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new gt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}monthsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startMonthlyWeatherStatistics(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addBaselineStart(t,e){t.addFieldInt32(1,e,0);}static addMonths(t,e){t.addFieldOffset(2,e,0);}static createMonthsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startMonthsVector(t,e){t.startVector(4,e,4);}static endMonthlyWeatherStatistics(t){return t.endObject()}static createMonthlyWeatherStatistics(e,i,s,n){return t.startMonthlyWeatherStatistics(e),t.addMetadata(e,i),t.addBaselineStart(e,s),t.addMonths(e,n),t.endMonthlyWeatherStatistics(e)}},get MoonPhase(){return nt},News:St,NextHourForecastData:At,Parameter:u,get ParameterType(){return Ct},PeriodicForecast:pt,Placement:Et,get PlacementType(){return Tt},Pollutant:_,get PollutantType(){return vt},PrecipitationAmount:rt,PrecipitationAmountByType:et,get PrecipitationType(){return $},get PrecipitationUnits(){return ut},get PressureTrend(){return q},get PressureUnits(){return ft},Quantiles:P,Range:M,ReservedProduct:Ot,get ResponseType(){return Ut},Schema:Yt,get Severity(){return a},get SignificanceType(){return o},get SourceType(){return Dt},StatementParameter:Vt,get StatementParameterType(){return Lt},get SummaryWeatherCondition(){return Mt},Swell:F,get TemperatureUnits(){return mt},TideEvent:W,get TideEventType(){return Wt},TideEvents:w,get TimeOfDay(){return wt},TimePeriod:H,TrendDeviation:V,UUID:p,get UnitType(){return Ht},get Urgency(){return r},Weather:Rt,WeatherAlertCollectionData:B,WeatherAlertSummary:x,WeatherChanges:Y,WeatherCollection:class t{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherCollection(e,i){return (i||new t).__init(e.readInt32(e.position())+e.position(),e)}static getSizePrefixedRootAsWeatherCollection(e,i){return e.setPosition(e.position()+4),(i||new t).__init(e.readInt32(e.position())+e.position(),e)}elements(t,e){const i=this.bb.__offset(this.bb_pos,4);return i?(e||new Rt).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}elementsLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherCollection(t){t.startObject(1);}static addElements(t,e){t.addFieldOffset(0,e,0);}static createElementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startElementsVector(t,e){t.startVector(4,e,4);}static endWeatherCollection(t){return t.endObject()}static createWeatherCollection(e,i){return t.startWeatherCollection(e),t.addElements(e,i),t.endWeatherCollection(e)}},get WeatherCondition(){return J},get WeatherHighlightParameterType(){return b},WeatherHighlights:j,WeatherHighlightsResponse:Z,WeatherHighlightsResponseParameter:K,WeatherHighlightsResponseStatement:z,WeatherHighlightsStatement:G,WeatherOutlook:Bt,WeatherStatement:xt,get WindUnits(){return Ft}});!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.STEADY=1]="STEADY",t[t.INC=2]="INC",t[t.DEC=3]="DEC";}(Qt||(Qt={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.MEAN=1]="MEAN";}(Xt||(Xt={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.TEMPERATURE_MIN=1]="TEMPERATURE_MIN",t[t.TEMPERATURE_MAX=2]="TEMPERATURE_MAX",t[t.PRECIPITATION=3]="PRECIPITATION",t[t.SNOW=4]="SNOW",t[t.UVI=5]="UVI";}(kt||(kt={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.CLEAR=1]="CLEAR",t[t.BLIZZARD=2]="BLIZZARD",t[t.BLOWING_DUST=3]="BLOWING_DUST",t[t.BLOWING_SNOW=4]="BLOWING_SNOW",t[t.BREEZY=5]="BREEZY",t[t.CLOUDY=6]="CLOUDY",t[t.DRIZZLE=7]="DRIZZLE",t[t.FLURRIES=8]="FLURRIES",t[t.FOGGY=9]="FOGGY",t[t.FREEZING_DRIZZLE=10]="FREEZING_DRIZZLE",t[t.FREEZING_RAIN=11]="FREEZING_RAIN",t[t.FRIGID=12]="FRIGID",t[t.HAIL=13]="HAIL",t[t.HAZE=14]="HAZE",t[t.HEAVY_RAIN=15]="HEAVY_RAIN",t[t.HEAVY_SNOW=16]="HEAVY_SNOW",t[t.HOT=17]="HOT",t[t.HURRICANE=18]="HURRICANE",t[t.ISOLATED_SHOWERS=19]="ISOLATED_SHOWERS",t[t.ISOLATED_SNOW_SHOWERS=20]="ISOLATED_SNOW_SHOWERS",t[t.ISOLATED_THUNDERSTORMS=21]="ISOLATED_THUNDERSTORMS",t[t.MOSTLY_CLEAR=22]="MOSTLY_CLEAR",t[t.MOSTLY_CLOUDY=23]="MOSTLY_CLOUDY",t[t.PARTLY_CLOUDY=24]="PARTLY_CLOUDY",t[t.RAIN=25]="RAIN",t[t.SCATTERED_SHOWERS=26]="SCATTERED_SHOWERS",t[t.SCATTERED_SNOW_SHOWERS=27]="SCATTERED_SNOW_SHOWERS",t[t.SCATTERED_THUNDERSTORMS=28]="SCATTERED_THUNDERSTORMS",t[t.SLEET=29]="SLEET",t[t.SMOKY=30]="SMOKY",t[t.SNOW=31]="SNOW",t[t.STRONG_STORMS=32]="STRONG_STORMS",t[t.SUN_FLURRIES=33]="SUN_FLURRIES",t[t.SUN_SHOWERS=34]="SUN_SHOWERS",t[t.THUNDERSTORMS=35]="THUNDERSTORMS",t[t.TROPICAL_STORM=36]="TROPICAL_STORM",t[t.WINDY=37]="WINDY",t[t.WINTRY_MIX=38]="WINTRY_MIX";}($t||($t={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.CLEAR=1]="CLEAR",t[t.HAIL=2]="HAIL",t[t.POSSIBLE_HAIL=3]="POSSIBLE_HAIL",t[t.SLEET=4]="SLEET",t[t.POSSIBLE_SLEET=5]="POSSIBLE_SLEET",t[t.HEAVY_RAIN=6]="HEAVY_RAIN",t[t.RAIN=7]="RAIN",t[t.DRIZZLE=8]="DRIZZLE",t[t.POSSIBLE_DRIZZLE=9]="POSSIBLE_DRIZZLE",t[t.HEAVY_SNOW=10]="HEAVY_SNOW",t[t.SNOW=11]="SNOW",t[t.FLURRIES=12]="FLURRIES",t[t.POSSIBLE_FLURRIES=13]="POSSIBLE_FLURRIES";}(qt||(qt={}));class Se{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPrecipitationRange(t,e){return (e||new Se).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPrecipitationRange(t,e){return t.setPosition(t.position()+4),(e||new Se).__init(t.readInt32(t.position())+t.position(),t)}expected(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readFloat32(this.bb_pos+t):0}minimum(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}maximum(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}static startPrecipitationRange(t){t.startObject(3);}static addExpected(t,e){t.addFieldFloat32(0,e,0);}static addMinimum(t,e){t.addFieldFloat32(1,e,0);}static addMaximum(t,e){t.addFieldFloat32(2,e,0);}static endPrecipitationRange(t){return t.endObject()}static createPrecipitationRange(t,e,i,s){return Se.startPrecipitationRange(t),Se.addExpected(t,e),Se.addMinimum(t,i),Se.addMaximum(t,s),Se.endPrecipitationRange(t)}}class Ae{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPrecipitationTypeRange(t,e){return (e||new Ae).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPrecipitationTypeRange(t,e){return t.setPosition(t.position()+4),(e||new Ae).__init(t.readInt32(t.position())+t.position(),t)}precipitationType(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}precipitationTypeLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationTypeArray(){const t=this.bb.__offset(this.bb_pos,4);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}expected(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}minimum(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}maximum(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}static startPrecipitationTypeRange(t){t.startObject(4);}static addPrecipitationType(t,e){t.addFieldOffset(0,e,0);}static createPrecipitationTypeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPrecipitationTypeVector(t,e){t.startVector(1,e,1);}static addExpected(t,e){t.addFieldFloat32(1,e,0);}static addMinimum(t,e){t.addFieldFloat32(2,e,0);}static addMaximum(t,e){t.addFieldFloat32(3,e,0);}static endPrecipitationTypeRange(t){return t.endObject()}static createPrecipitationTypeRange(t,e,i,s,n){return Ae.startPrecipitationTypeRange(t),Ae.addPrecipitationType(t,e),Ae.addExpected(t,i),Ae.addMinimum(t,s),Ae.addMaximum(t,n),Ae.endPrecipitationTypeRange(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.RISING=1]="RISING",t[t.FALLING=2]="FALLING",t[t.STEADY=3]="STEADY";}(Jt||(Jt={}));class Oe{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsCurrentWeatherData(t,e){return (e||new Oe).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsCurrentWeatherData(t,e){return t.setPosition(t.position()+4),(e||new Oe).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}conditionCode(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionCodeLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionCodeArray(){const t=this.bb.__offset(this.bb_pos,6);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}asOf(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readInt8(this.bb_pos+t):0}daylight(){const t=this.bb.__offset(this.bb_pos,18);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}humidity(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readInt8(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmountNext1hByType(t,e){const i=this.bb.__offset(this.bb_pos,24);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext1hByTypeLength(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountNext6hByType(t,e){const i=this.bb.__offset(this.bb_pos,26);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext6hByTypeLength(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountNext24hByType(t,e){const i=this.bb.__offset(this.bb_pos,28);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountNext24hByTypeLength(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious1hByType(t,e){const i=this.bb.__offset(this.bb_pos,30);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious1hByTypeLength(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious6hByType(t,e){const i=this.bb.__offset(this.bb_pos,32);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious6hByTypeLength(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationAmountPrevious24hByType(t,e){const i=this.bb.__offset(this.bb_pos,34);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountPrevious24hByTypeLength(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.__vector_len(this.bb_pos+t):0}snowfallAmountNext1h(t){const e=this.bb.__offset(this.bb_pos,36);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAmountNext6h(t){const e=this.bb.__offset(this.bb_pos,38);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAmountNext24h(t){const e=this.bb.__offset(this.bb_pos,40);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAmountPrevious1h(t){const e=this.bb.__offset(this.bb_pos,42);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAmountPrevious6h(t){const e=this.bb.__offset(this.bb_pos,44);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAmountPrevious24h(t){const e=this.bb.__offset(this.bb_pos,46);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readFloat32(this.bb_pos+t):0}pressure(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}pressureTrend(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readUint8(this.bb_pos+t):Jt.UNKNOWN}temperature(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparent(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureDewPoint(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndex(){const t=this.bb.__offset(this.bb_pos,60);return t?this.bb.readUint8(this.bb_pos+t):0}visibility(){const t=this.bb.__offset(this.bb_pos,62);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,64);return t?this.bb.readUint16(this.bb_pos+t):0}windGust(){const t=this.bb.__offset(this.bb_pos,66);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,68);return t?this.bb.readFloat32(this.bb_pos+t):0}unknown34(){const t=this.bb.__offset(this.bb_pos,70);return t?this.bb.readUint8(this.bb_pos+t):0}static startCurrentWeatherData(t){t.startObject(34);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addConditionCode(t,e){t.addFieldOffset(1,e,0);}static createConditionCodeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionCodeVector(t,e){t.startVector(1,e,1);}static addAsOf(t,e){t.addFieldInt32(2,e,0);}static addCloudCover(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(4,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(5,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(6,e,0);}static addDaylight(t,e){t.addFieldInt8(7,+e,0);}static addHumidity(t,e){t.addFieldInt8(8,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(9,e,0);}static addPrecipitationAmountNext1hByType(t,e){t.addFieldOffset(10,e,0);}static createPrecipitationAmountNext1hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext1hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountNext6hByType(t,e){t.addFieldOffset(11,e,0);}static createPrecipitationAmountNext6hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext6hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountNext24hByType(t,e){t.addFieldOffset(12,e,0);}static createPrecipitationAmountNext24hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountNext24hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious1hByType(t,e){t.addFieldOffset(13,e,0);}static createPrecipitationAmountPrevious1hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious1hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious6hByType(t,e){t.addFieldOffset(14,e,0);}static createPrecipitationAmountPrevious6hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious6hByTypeVector(t,e){t.startVector(4,e,4);}static addPrecipitationAmountPrevious24hByType(t,e){t.addFieldOffset(15,e,0);}static createPrecipitationAmountPrevious24hByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountPrevious24hByTypeVector(t,e){t.startVector(4,e,4);}static addSnowfallAmountNext1h(t,e){t.addFieldOffset(16,e,0);}static addSnowfallAmountNext6h(t,e){t.addFieldOffset(17,e,0);}static addSnowfallAmountNext24h(t,e){t.addFieldOffset(18,e,0);}static addSnowfallAmountPrevious1h(t,e){t.addFieldOffset(19,e,0);}static addSnowfallAmountPrevious6h(t,e){t.addFieldOffset(20,e,0);}static addSnowfallAmountPrevious24h(t,e){t.addFieldOffset(21,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(22,e,0);}static addPressure(t,e){t.addFieldFloat32(23,e,0);}static addPressureTrend(t,e){t.addFieldInt8(24,e,Jt.UNKNOWN);}static addTemperature(t,e){t.addFieldFloat32(25,e,0);}static addTemperatureApparent(t,e){t.addFieldFloat32(26,e,0);}static addTemperatureDewPoint(t,e){t.addFieldFloat32(27,e,0);}static addUvIndex(t,e){t.addFieldInt8(28,e,0);}static addVisibility(t,e){t.addFieldFloat32(29,e,0);}static addWindDirection(t,e){t.addFieldInt16(30,e,0);}static addWindGust(t,e){t.addFieldFloat32(31,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(32,e,0);}static addUnknown34(t,e){t.addFieldInt8(33,e,0);}static endCurrentWeatherData(t){return t.endObject()}}class Re{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayPartForecast(t,e){return (e||new Re).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDayPartForecast(t,e){return t.setPosition(t.position()+4),(e||new Re).__init(t.readInt32(t.position())+t.position(),t)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readInt8(this.bb_pos+t):0}conditionCode(t){const e=this.bb.__offset(this.bb_pos,16);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionCodeLength(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionCodeArray(){const t=this.bb.__offset(this.bb_pos,16);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}humidity(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMax(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMin(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationAmountByType(t,e){const i=this.bb.__offset(this.bb_pos,24);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountByTypeLength(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.__vector_len(this.bb_pos+t):0}snowfallAmount(t){const e=this.bb.__offset(this.bb_pos,26);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationChance(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(t){const e=this.bb.__offset(this.bb_pos,30);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}precipitationTypeLength(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationTypeArray(){const t=this.bb.__offset(this.bb_pos,30);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}temperatureMax(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMin(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMax(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMin(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readUint16(this.bb_pos+t):0}windGustSpeedMax(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedMax(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readFloat32(this.bb_pos+t):0}perceivedPrecipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndexMin(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readUint8(this.bb_pos+t):0}uvIndexMax(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readUint8(this.bb_pos+t):0}temperatureApparentMin(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparentMax(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readFloat32(this.bb_pos+t):0}daylight(){const t=this.bb.__offset(this.bb_pos,60);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}unknown30(){const t=this.bb.__offset(this.bb_pos,62);return t?this.bb.readUint8(this.bb_pos+t):0}static startDayPartForecast(t){t.startObject(30);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addForecastEnd(t,e){t.addFieldInt32(1,e,0);}static addCloudCover(t,e){t.addFieldInt8(2,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(4,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(5,e,0);}static addConditionCode(t,e){t.addFieldOffset(6,e,0);}static createConditionCodeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionCodeVector(t,e){t.startVector(1,e,1);}static addHumidity(t,e){t.addFieldInt8(7,e,0);}static addHumidityMax(t,e){t.addFieldInt8(8,e,0);}static addHumidityMin(t,e){t.addFieldInt8(9,e,0);}static addPrecipitationAmountByType(t,e){t.addFieldOffset(10,e,0);}static createPrecipitationAmountByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountByTypeVector(t,e){t.startVector(4,e,4);}static addSnowfallAmount(t,e){t.addFieldOffset(11,e,0);}static addPrecipitationChance(t,e){t.addFieldInt8(12,e,0);}static addPrecipitationType(t,e){t.addFieldOffset(13,e,0);}static createPrecipitationTypeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPrecipitationTypeVector(t,e){t.startVector(1,e,1);}static addTemperatureMax(t,e){t.addFieldFloat32(14,e,0);}static addTemperatureMin(t,e){t.addFieldFloat32(15,e,0);}static addVisibilityMax(t,e){t.addFieldFloat32(16,e,0);}static addVisibilityMin(t,e){t.addFieldFloat32(17,e,0);}static addWindDirection(t,e){t.addFieldInt16(18,e,0);}static addWindGustSpeedMax(t,e){t.addFieldFloat32(19,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(20,e,0);}static addWindSpeedMax(t,e){t.addFieldFloat32(21,e,0);}static addPrecipitationIntensityMax(t,e){t.addFieldFloat32(22,e,0);}static addPerceivedPrecipitationIntensityMax(t,e){t.addFieldFloat32(23,e,0);}static addUvIndexMin(t,e){t.addFieldInt8(24,e,0);}static addUvIndexMax(t,e){t.addFieldInt8(25,e,0);}static addTemperatureApparentMin(t,e){t.addFieldFloat32(26,e,0);}static addTemperatureApparentMax(t,e){t.addFieldFloat32(27,e,0);}static addDaylight(t,e){t.addFieldInt8(28,+e,0);}static addUnknown30(t,e){t.addFieldInt8(29,e,0);}static endDayPartForecast(t){return t.endObject()}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.NEW=1]="NEW",t[t.WAXING_CRESCENT=2]="WAXING_CRESCENT",t[t.FIRST_QUARTER=3]="FIRST_QUARTER",t[t.WAXING_GIBBOUS=4]="WAXING_GIBBOUS",t[t.FULL=5]="FULL",t[t.WANING_GIBBOUS=6]="WANING_GIBBOUS",t[t.THIRD_QUARTER=7]="THIRD_QUARTER",t[t.WANING_CRESCENT=8]="WANING_CRESCENT";}(te||(te={}));class Fe{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayWeatherConditions(t,e){return (e||new Fe).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDayWeatherConditions(t,e){return t.setPosition(t.position()+4),(e||new Fe).__init(t.readInt32(t.position())+t.position(),t)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}conditionCode(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionCodeLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionCodeArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}humidityMax(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}humidityMin(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}maxUvIndex(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readUint8(this.bb_pos+t):0}moonPhase(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint8(this.bb_pos+t):te.UNKNOWN}moonrise(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint32(this.bb_pos+t):null}moonset(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readUint32(this.bb_pos+t):null}precipitationAmountByType(t,e){const i=this.bb.__offset(this.bb_pos,22);return i?(e||new Ae).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}precipitationAmountByTypeLength(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.__vector_len(this.bb_pos+t):0}snowfallAmount(t){const e=this.bb.__offset(this.bb_pos,24);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationChance(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(t){const e=this.bb.__offset(this.bb_pos,28);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}precipitationTypeLength(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationTypeArray(){const t=this.bb.__offset(this.bb_pos,28);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}solarMidnight(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readUint32(this.bb_pos+t):null}solarNoon(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readUint32(this.bb_pos+t):null}sunrise(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseCivil(){const t=this.bb.__offset(this.bb_pos,36);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseNautical(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readUint32(this.bb_pos+t):null}sunriseAstronomical(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readUint32(this.bb_pos+t):null}sunset(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetCivil(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetNautical(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readUint32(this.bb_pos+t):null}sunsetAstronomical(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readUint32(this.bb_pos+t):null}temperatureMax(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMaxTime(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readUint32(this.bb_pos+t):null}temperatureMin(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureMinTime(){const t=this.bb.__offset(this.bb_pos,56);return t?this.bb.readUint32(this.bb_pos+t):null}windGustSpeedMax(){const t=this.bb.__offset(this.bb_pos,58);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedAvg(){const t=this.bb.__offset(this.bb_pos,60);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeedMax(){const t=this.bb.__offset(this.bb_pos,62);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMax(){const t=this.bb.__offset(this.bb_pos,64);return t?this.bb.readFloat32(this.bb_pos+t):0}visibilityMin(){const t=this.bb.__offset(this.bb_pos,66);return t?this.bb.readFloat32(this.bb_pos+t):0}daytimeForecast(t){const e=this.bb.__offset(this.bb_pos,68);return e?(t||new Re).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}overnightForecast(t){const e=this.bb.__offset(this.bb_pos,70);return e?(t||new Re).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}restOfDayForecast(t){const e=this.bb.__offset(this.bb_pos,72);return e?(t||new Re).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}unknown36(){const t=this.bb.__offset(this.bb_pos,74);return t?this.bb.readUint8(this.bb_pos+t):0}static startDayWeatherConditions(t){t.startObject(36);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addForecastEnd(t,e){t.addFieldInt32(1,e,0);}static addConditionCode(t,e){t.addFieldOffset(2,e,0);}static createConditionCodeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionCodeVector(t,e){t.startVector(1,e,1);}static addHumidityMax(t,e){t.addFieldInt8(3,e,0);}static addHumidityMin(t,e){t.addFieldInt8(4,e,0);}static addMaxUvIndex(t,e){t.addFieldInt8(5,e,0);}static addMoonPhase(t,e){t.addFieldInt8(6,e,te.UNKNOWN);}static addMoonrise(t,e){t.addFieldInt32(7,e,null);}static addMoonset(t,e){t.addFieldInt32(8,e,null);}static addPrecipitationAmountByType(t,e){t.addFieldOffset(9,e,0);}static createPrecipitationAmountByTypeVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPrecipitationAmountByTypeVector(t,e){t.startVector(4,e,4);}static addSnowfallAmount(t,e){t.addFieldOffset(10,e,0);}static addPrecipitationChance(t,e){t.addFieldInt8(11,e,0);}static addPrecipitationType(t,e){t.addFieldOffset(12,e,0);}static createPrecipitationTypeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPrecipitationTypeVector(t,e){t.startVector(1,e,1);}static addSolarMidnight(t,e){t.addFieldInt32(13,e,null);}static addSolarNoon(t,e){t.addFieldInt32(14,e,null);}static addSunrise(t,e){t.addFieldInt32(15,e,null);}static addSunriseCivil(t,e){t.addFieldInt32(16,e,null);}static addSunriseNautical(t,e){t.addFieldInt32(17,e,null);}static addSunriseAstronomical(t,e){t.addFieldInt32(18,e,null);}static addSunset(t,e){t.addFieldInt32(19,e,null);}static addSunsetCivil(t,e){t.addFieldInt32(20,e,null);}static addSunsetNautical(t,e){t.addFieldInt32(21,e,null);}static addSunsetAstronomical(t,e){t.addFieldInt32(22,e,null);}static addTemperatureMax(t,e){t.addFieldFloat32(23,e,0);}static addTemperatureMaxTime(t,e){t.addFieldInt32(24,e,null);}static addTemperatureMin(t,e){t.addFieldFloat32(25,e,0);}static addTemperatureMinTime(t,e){t.addFieldInt32(26,e,null);}static addWindGustSpeedMax(t,e){t.addFieldFloat32(27,e,0);}static addWindSpeedAvg(t,e){t.addFieldFloat32(28,e,0);}static addWindSpeedMax(t,e){t.addFieldFloat32(29,e,0);}static addVisibilityMax(t,e){t.addFieldFloat32(30,e,0);}static addVisibilityMin(t,e){t.addFieldFloat32(31,e,0);}static addDaytimeForecast(t,e){t.addFieldOffset(32,e,0);}static addOvernightForecast(t,e){t.addFieldOffset(33,e,0);}static addRestOfDayForecast(t,e){t.addFieldOffset(34,e,0);}static addUnknown36(t,e){t.addFieldInt8(35,e,0);}static endDayWeatherConditions(t){return t.endObject()}}class Ne{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDailyForecastData(t,e){return (e||new Ne).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDailyForecastData(t,e){return t.setPosition(t.position()+4),(e||new Ne).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}days(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new Fe).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}daysLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startDailyForecastData(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addDays(t,e){t.addFieldOffset(1,e,0);}static createDaysVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startDaysVector(t,e){t.startVector(4,e,4);}static endDailyForecastData(t){return t.endObject()}static createDailyForecastData(t,e,i){return Ne.startDailyForecastData(t),Ne.addMetadata(t,e),Ne.addDays(t,i),Ne.endDailyForecastData(t)}}class Pe{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDayOfYearWeatherStatistics(t,e){return (e||new Pe).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDayOfYearWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new Pe).__init(t.readInt32(t.position())+t.position(),t)}dayOfYear(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readInt16(this.bb_pos+t):0}temperature(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new M).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationProbability(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint8(this.bb_pos+t):0}precipitationAverage(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationQuantiles(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new P).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAverage(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallQuantiles(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new P).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startDayOfYearWeatherStatistics(t){t.startObject(7);}static addDayOfYear(t,e){t.addFieldInt16(0,e,0);}static addTemperature(t,e){t.addFieldOffset(1,e,0);}static addPrecipitationProbability(t,e){t.addFieldInt8(2,e,0);}static addPrecipitationAverage(t,e){t.addFieldFloat32(3,e,0);}static addPrecipitationQuantiles(t,e){t.addFieldOffset(4,e,0);}static addSnowfallAverage(t,e){t.addFieldFloat32(5,e,0);}static addSnowfallQuantiles(t,e){t.addFieldOffset(6,e,0);}static endDayOfYearWeatherStatistics(t){return t.endObject()}}class ge{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsDailyWeatherStatistics(t,e){return (e||new ge).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsDailyWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new ge).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}baselineStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}days(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new Pe).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}daysLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startDailyWeatherStatistics(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addBaselineStart(t,e){t.addFieldInt32(1,e,0);}static addDays(t,e){t.addFieldOffset(2,e,0);}static createDaysVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startDaysVector(t,e){t.startVector(4,e,4);}static endDailyWeatherStatistics(t){return t.endObject()}static createDailyWeatherStatistics(t,e,i,s){return ge.startDailyWeatherStatistics(t),ge.addMetadata(t,e),ge.addBaselineStart(t,i),ge.addDays(t,s),ge.endDailyWeatherStatistics(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.MUCH_HIGHER=1]="MUCH_HIGHER",t[t.HIGHER=2]="HIGHER",t[t.NORMAL=3]="NORMAL",t[t.LOWER=4]="LOWER",t[t.MUCH_LOWER=5]="MUCH_LOWER";}(ee||(ee={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.IMPERIAL=1]="IMPERIAL",t[t.METRIC=2]="METRIC";}(ie||(ie={}));class Ce{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastPeriodSummary(t,e){return (e||new Ce).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastPeriodSummary(t,e){return t.setPosition(t.position()+4),(e||new Ce).__init(t.readInt32(t.position())+t.position(),t)}startTime(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):null}condition(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}precipitationChance(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}static startForecastPeriodSummary(t){t.startObject(5);}static addStartTime(t,e){t.addFieldInt32(0,e,0);}static addEndTime(t,e){t.addFieldInt32(1,e,null);}static addCondition(t,e){t.addFieldOffset(2,e,0);}static createConditionVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionVector(t,e){t.startVector(1,e,1);}static addPrecipitationChance(t,e){t.addFieldInt8(3,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(4,e,0);}static endForecastPeriodSummary(t){return t.endObject()}static createForecastPeriodSummary(t,e,i,s,n,a){return Ce.startForecastPeriodSummary(t),Ce.addStartTime(t,e),null!==i&&Ce.addEndTime(t,i),Ce.addCondition(t,s),Ce.addPrecipitationChance(t,n),Ce.addPrecipitationIntensity(t,a),Ce.endForecastPeriodSummary(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.INCHES=1]="INCHES",t[t.METRIC=2]="METRIC";}(se||(se={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.MILLIBAR=1]="MILLIBAR",t[t.IN_HG=2]="IN_HG",t[t.MM_HG=3]="MM_HG",t[t.HECTOPASCALS=4]="HECTOPASCALS",t[t.KILOPASCALS=5]="KILOPASCALS";}(ne||(ne={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.CELSIUS=1]="CELSIUS",t[t.FAHRENHEIT=2]="FAHRENHEIT";}(ae||(ae={}));class ve{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourWeatherConditions(t,e){return (e||new ve).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourWeatherConditions(t,e){return t.setPosition(t.position()+4),(e||new ve).__init(t.readInt32(t.position())+t.position(),t)}forecastStart(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint32(this.bb_pos+t):0}cloudCover(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverLowAltPct(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverMidAltPct(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readInt8(this.bb_pos+t):0}cloudCoverHighAltPct(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readInt8(this.bb_pos+t):0}conditionCode(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}conditionCodeLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}conditionCodeArray(){const t=this.bb.__offset(this.bb_pos,14);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}daylight(){const t=this.bb.__offset(this.bb_pos,16);return !!t&&!!this.bb.readInt8(this.bb_pos+t)}humidity(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readInt8(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationAmount(t){const e=this.bb.__offset(this.bb_pos,22);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationChance(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationType(t){const e=this.bb.__offset(this.bb_pos,28);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}precipitationTypeLength(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationTypeArray(){const t=this.bb.__offset(this.bb_pos,28);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}pressure(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readFloat32(this.bb_pos+t):0}pressureTrend(){const t=this.bb.__offset(this.bb_pos,32);return t?this.bb.readUint8(this.bb_pos+t):Jt.UNKNOWN}snowfallIntensity(){const t=this.bb.__offset(this.bb_pos,34);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallAmount(t){const e=this.bb.__offset(this.bb_pos,36);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}temperature(){const t=this.bb.__offset(this.bb_pos,38);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureApparent(){const t=this.bb.__offset(this.bb_pos,40);return t?this.bb.readFloat32(this.bb_pos+t):0}temperatureDewPoint(){const t=this.bb.__offset(this.bb_pos,42);return t?this.bb.readFloat32(this.bb_pos+t):0}uvIndex(){const t=this.bb.__offset(this.bb_pos,44);return t?this.bb.readUint8(this.bb_pos+t):0}visibility(){const t=this.bb.__offset(this.bb_pos,46);return t?this.bb.readFloat32(this.bb_pos+t):0}windDirection(){const t=this.bb.__offset(this.bb_pos,48);return t?this.bb.readUint16(this.bb_pos+t):0}windGust(){const t=this.bb.__offset(this.bb_pos,50);return t?this.bb.readFloat32(this.bb_pos+t):0}windSpeed(){const t=this.bb.__offset(this.bb_pos,52);return t?this.bb.readFloat32(this.bb_pos+t):0}unknown26(){const t=this.bb.__offset(this.bb_pos,54);return t?this.bb.readUint8(this.bb_pos+t):0}static startHourWeatherConditions(t){t.startObject(26);}static addForecastStart(t,e){t.addFieldInt32(0,e,0);}static addCloudCover(t,e){t.addFieldInt8(1,e,0);}static addCloudCoverLowAltPct(t,e){t.addFieldInt8(2,e,0);}static addCloudCoverMidAltPct(t,e){t.addFieldInt8(3,e,0);}static addCloudCoverHighAltPct(t,e){t.addFieldInt8(4,e,0);}static addConditionCode(t,e){t.addFieldOffset(5,e,0);}static createConditionCodeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startConditionCodeVector(t,e){t.startVector(1,e,1);}static addDaylight(t,e){t.addFieldInt8(6,+e,0);}static addHumidity(t,e){t.addFieldInt8(7,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(8,e,0);}static addPrecipitationAmount(t,e){t.addFieldOffset(9,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(10,e,0);}static addPrecipitationChance(t,e){t.addFieldInt8(11,e,0);}static addPrecipitationType(t,e){t.addFieldOffset(12,e,0);}static createPrecipitationTypeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPrecipitationTypeVector(t,e){t.startVector(1,e,1);}static addPressure(t,e){t.addFieldFloat32(13,e,0);}static addPressureTrend(t,e){t.addFieldInt8(14,e,Jt.UNKNOWN);}static addSnowfallIntensity(t,e){t.addFieldFloat32(15,e,0);}static addSnowfallAmount(t,e){t.addFieldOffset(16,e,0);}static addTemperature(t,e){t.addFieldFloat32(17,e,0);}static addTemperatureApparent(t,e){t.addFieldFloat32(18,e,0);}static addTemperatureDewPoint(t,e){t.addFieldFloat32(19,e,0);}static addUvIndex(t,e){t.addFieldInt8(20,e,0);}static addVisibility(t,e){t.addFieldFloat32(21,e,0);}static addWindDirection(t,e){t.addFieldInt16(22,e,0);}static addWindGust(t,e){t.addFieldFloat32(23,e,0);}static addWindSpeed(t,e){t.addFieldFloat32(24,e,0);}static addUnknown26(t,e){t.addFieldInt8(25,e,0);}static endHourWeatherConditions(t){return t.endObject()}}class Ue{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsHourlyForecastData(t,e){return (e||new Ue).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsHourlyForecastData(t,e){return t.setPosition(t.position()+4),(e||new Ue).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}hours(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new ve).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}hoursLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startHourlyForecastData(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addHours(t,e){t.addFieldOffset(1,e,0);}static createHoursVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startHoursVector(t,e){t.startVector(4,e,4);}static endHourlyForecastData(t){return t.endObject()}static createHourlyForecastData(t,e,i){return Ue.startHourlyForecastData(t),Ue.addMetadata(t,e),Ue.addHours(t,i),Ue.endHourlyForecastData(t)}}class De{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsNewsPlacement(t,e){return (e||new De).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsNewsPlacement(t,e){return t.setPosition(t.position()+4),(e||new De).__init(t.readInt32(t.position())+t.position(),t)}priority(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}articles(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new l).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}articlesLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}placement(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}placementLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}placementArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}static startNewsPlacement(t){t.startObject(3);}static addPriority(t,e){t.addFieldInt8(0,e,0);}static addArticles(t,e){t.addFieldOffset(1,e,0);}static createArticlesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startArticlesVector(t,e){t.startVector(4,e,4);}static addPlacement(t,e){t.addFieldOffset(2,e,0);}static createPlacementVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPlacementVector(t,e){t.startVector(1,e,1);}static endNewsPlacement(t){return t.endObject()}static createNewsPlacement(t,e,i,s){return De.startNewsPlacement(t),De.addPriority(t,e),De.addArticles(t,i),De.addPlacement(t,s),De.endNewsPlacement(t)}}class Le{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsNews(t,e){return (e||new Le).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsNews(t,e){return t.setPosition(t.position()+4),(e||new Le).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}placements(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new De).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}placementsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startNews(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addPlacements(t,e){t.addFieldOffset(1,e,0);}static createPlacementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPlacementsVector(t,e){t.startVector(4,e,4);}static endNews(t){return t.endObject()}static createNews(t,e,i){return Le.startNews(t),Le.addMetadata(t,e),Le.addPlacements(t,i),Le.endNews(t)}}class Me{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsNextHourForecastData(t,e){return (e||new Me).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsNextHourForecastData(t,e){return t.setPosition(t.position()+4),(e||new Me).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}condition(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new f).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}conditionLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}summary(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new Ce).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}summaryLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}forecastStart(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.readUint32(this.bb_pos+t):0}forecastEnd(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readUint32(this.bb_pos+t):0}minutes(t,e){const i=this.bb.__offset(this.bb_pos,14);return i?(e||new E).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}minutesLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}static startNextHourForecastData(t){t.startObject(6);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addCondition(t,e){t.addFieldOffset(1,e,0);}static createConditionVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startConditionVector(t,e){t.startVector(4,e,4);}static addSummary(t,e){t.addFieldOffset(2,e,0);}static createSummaryVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startSummaryVector(t,e){t.startVector(4,e,4);}static addForecastStart(t,e){t.addFieldInt32(3,e,0);}static addForecastEnd(t,e){t.addFieldInt32(4,e,0);}static addMinutes(t,e){t.addFieldOffset(5,e,0);}static createMinutesVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startMinutesVector(t,e){t.startVector(4,e,4);}static endNextHourForecastData(t){return t.endObject()}static createNextHourForecastData(t,e,i,s,n,a,o){return Me.startNextHourForecastData(t),Me.addMetadata(t,e),Me.addCondition(t,i),Me.addSummary(t,s),Me.addForecastStart(t,n),Me.addForecastEnd(t,a),Me.addMinutes(t,o),Me.endNextHourForecastData(t)}}class We{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPeriodicForecast(t,e){return (e||new We).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPeriodicForecast(t,e){return t.setPosition(t.position()+4),(e||new We).__init(t.readInt32(t.position())+t.position(),t)}periodLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):0}periods(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new Re).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}periodsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startPeriodicForecast(t){t.startObject(2);}static addPeriodLength(t,e){t.addFieldInt8(0,e,0);}static addPeriods(t,e){t.addFieldOffset(1,e,0);}static createPeriodsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startPeriodsVector(t,e){t.startVector(4,e,4);}static endPeriodicForecast(t){return t.endObject()}static createPeriodicForecast(t,e,i){return We.startPeriodicForecast(t),We.addPeriodLength(t,e),We.addPeriods(t,i),We.endPeriodicForecast(t)}}class we{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPeriodicForecasts(t,e){return (e||new we).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPeriodicForecasts(t,e){return t.setPosition(t.position()+4),(e||new we).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecasts(t,e){const i=this.bb.__offset(this.bb_pos,6);return i?(e||new We).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}forecastsLength(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.__vector_len(this.bb_pos+t):0}static startPeriodicForecasts(t){t.startObject(2);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addForecasts(t,e){t.addFieldOffset(1,e,0);}static createForecastsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startForecastsVector(t,e){t.startVector(4,e,4);}static endPeriodicForecasts(t){return t.endObject()}static createPeriodicForecasts(t,e,i){return we.startPeriodicForecasts(t),we.addMetadata(t,e),we.addForecasts(t,i),we.endPeriodicForecasts(t)}}class He{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsPrecipitationEventDetails(t,e){return (e||new He).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsPrecipitationEventDetails(t,e){return t.setPosition(t.position()+4),(e||new He).__init(t.readInt32(t.position())+t.position(),t)}precipitationType(t){const e=this.bb.__offset(this.bb_pos,4);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}precipitationTypeLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}precipitationTypeArray(){const t=this.bb.__offset(this.bb_pos,4);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}precipitationChance(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readInt8(this.bb_pos+t):0}organization(t){const e=this.bb.__offset(this.bb_pos,8);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}organizationLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}organizationArray(){const t=this.bb.__offset(this.bb_pos,8);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}totalAmount(t){const e=this.bb.__offset(this.bb_pos,10);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}totalSnowAmount(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new Se).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}precipitationIntensity(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readFloat32(this.bb_pos+t):0}perceivedPrecipitationIntensity(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readFloat32(this.bb_pos+t):0}perceivedPrecipitationIntensityMax(){const t=this.bb.__offset(this.bb_pos,20);return t?this.bb.readFloat32(this.bb_pos+t):0}static startPrecipitationEventDetails(t){t.startObject(9);}static addPrecipitationType(t,e){t.addFieldOffset(0,e,0);}static createPrecipitationTypeVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startPrecipitationTypeVector(t,e){t.startVector(1,e,1);}static addPrecipitationChance(t,e){t.addFieldInt8(1,e,0);}static addOrganization(t,e){t.addFieldOffset(2,e,0);}static createOrganizationVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startOrganizationVector(t,e){t.startVector(1,e,1);}static addTotalAmount(t,e){t.addFieldOffset(3,e,0);}static addTotalSnowAmount(t,e){t.addFieldOffset(4,e,0);}static addPrecipitationIntensity(t,e){t.addFieldFloat32(5,e,0);}static addPrecipitationIntensityMax(t,e){t.addFieldFloat32(6,e,0);}static addPerceivedPrecipitationIntensity(t,e){t.addFieldFloat32(7,e,0);}static addPerceivedPrecipitationIntensityMax(t,e){t.addFieldFloat32(8,e,0);}static endPrecipitationEventDetails(t){return t.endObject()}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.PRECIPITATION=1]="PRECIPITATION";}(oe||(oe={}));class Ve{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherEvent(t,e){return (e||new Ve).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherEvent(t,e){return t.setPosition(t.position()+4),(e||new Ve).__init(t.readInt32(t.position())+t.position(),t)}eventType(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readUint8(this.bb_pos+t):oe.UNKNOWN}startTime(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}endTime(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readUint32(this.bb_pos+t):0}summaryText(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.__string(this.bb_pos+e,t):null}detailText(t){const e=this.bb.__offset(this.bb_pos,12);return e?this.bb.__string(this.bb_pos+e,t):null}area(t){const e=this.bb.__offset(this.bb_pos,14);return e?this.bb.__string(this.bb_pos+e,t):null}precipitationDetails(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new He).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startWeatherEvent(t){t.startObject(7);}static addEventType(t,e){t.addFieldInt8(0,e,oe.UNKNOWN);}static addStartTime(t,e){t.addFieldInt32(1,e,0);}static addEndTime(t,e){t.addFieldInt32(2,e,0);}static addSummaryText(t,e){t.addFieldOffset(3,e,0);}static addDetailText(t,e){t.addFieldOffset(4,e,0);}static addArea(t,e){t.addFieldOffset(5,e,0);}static addPrecipitationDetails(t,e){t.addFieldOffset(6,e,0);}static endWeatherEvent(t){return t.endObject()}}class xe{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherEvents(t,e){return (e||new xe).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherEvents(t,e){return t.setPosition(t.position()+4),(e||new xe).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}locale(t){const e=this.bb.__offset(this.bb_pos,6);return e?this.bb.__string(this.bb_pos+e,t):null}events(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new Ve).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}eventsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherEvents(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addLocale(t,e){t.addFieldOffset(1,e,0);}static addEvents(t,e){t.addFieldOffset(2,e,0);}static createEventsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startEventsVector(t,e){t.startVector(4,e,4);}static endWeatherEvents(t){return t.endObject()}static createWeatherEvents(t,e,i,s){return xe.startWeatherEvents(t),xe.addMetadata(t,e),xe.addLocale(t,i),xe.addEvents(t,s),xe.endWeatherEvents(t)}}class Be{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeather(t,e){return (e||new Be).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeather(t,e){return t.setPosition(t.position()+4),(e||new Be).__init(t.readInt32(t.position())+t.position(),t)}airQuality(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new c).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}currentWeather(t){const e=this.bb.__offset(this.bb_pos,6);return e?(t||new Oe).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastDaily(t){const e=this.bb.__offset(this.bb_pos,8);return e?(t||new Ne).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastHourly(t){const e=this.bb.__offset(this.bb_pos,10);return e?(t||new Ue).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastPeriodic(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new we).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastNextHour(t){const e=this.bb.__offset(this.bb_pos,14);return e?(t||new Me).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}historicalComparisons(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new R).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}weatherChanges(t){const e=this.bb.__offset(this.bb_pos,18);return e?(t||new Y).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}forecastHighlights(t){const e=this.bb.__offset(this.bb_pos,20);return e?(t||new j).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}weatherAlerts(t){const e=this.bb.__offset(this.bb_pos,22);return e?(t||new B).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}locationInfo(t){const e=this.bb.__offset(this.bb_pos,24);return e?(t||new L).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}marineForecast(t){const e=this.bb.__offset(this.bb_pos,26);return e?(t||new U).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}tideEvents(t){const e=this.bb.__offset(this.bb_pos,28);return e?(t||new w).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}dataNotice(t){const e=this.bb.__offset(this.bb_pos,30);return e?(t||new I).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}news(t){const e=this.bb.__offset(this.bb_pos,32);return e?(t||new Le).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}weatherEvents(t){const e=this.bb.__offset(this.bb_pos,34);return e?(t||new xe).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startWeather(t){t.startObject(16);}static addAirQuality(t,e){t.addFieldOffset(0,e,0);}static addCurrentWeather(t,e){t.addFieldOffset(1,e,0);}static addForecastDaily(t,e){t.addFieldOffset(2,e,0);}static addForecastHourly(t,e){t.addFieldOffset(3,e,0);}static addForecastPeriodic(t,e){t.addFieldOffset(4,e,0);}static addForecastNextHour(t,e){t.addFieldOffset(5,e,0);}static addHistoricalComparisons(t,e){t.addFieldOffset(6,e,0);}static addWeatherChanges(t,e){t.addFieldOffset(7,e,0);}static addForecastHighlights(t,e){t.addFieldOffset(8,e,0);}static addWeatherAlerts(t,e){t.addFieldOffset(9,e,0);}static addLocationInfo(t,e){t.addFieldOffset(10,e,0);}static addMarineForecast(t,e){t.addFieldOffset(11,e,0);}static addTideEvents(t,e){t.addFieldOffset(12,e,0);}static addDataNotice(t,e){t.addFieldOffset(13,e,0);}static addNews(t,e){t.addFieldOffset(14,e,0);}static addWeatherEvents(t,e){t.addFieldOffset(15,e,0);}static endWeather(t){return t.endObject()}static finishWeatherBuffer(t,e){t.finish(e);}static finishSizePrefixedWeatherBuffer(t,e){t.finish(e,void 0,true);}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.MILES_PER_HOUR=1]="MILES_PER_HOUR",t[t.KILOMETERS_PER_HOUR=2]="KILOMETERS_PER_HOUR",t[t.METERS_PER_SEC=3]="METERS_PER_SEC",t[t.BEAUFORT=4]="BEAUFORT",t[t.KNOTS=5]="KNOTS";}(re||(re={}));class Ye{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsForecastSummaryRequest(t,e){return (e||new Ye).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsForecastSummaryRequest(t,e){return t.setPosition(t.position()+4),(e||new Ye).__init(t.readInt32(t.position())+t.position(),t)}weather(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new Be).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}latitude(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readFloat32(this.bb_pos+t):0}longitude(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}summaryContext(t){const e=this.bb.__offset(this.bb_pos,10);return e?this.bb.readUint8(this.bb.__vector(this.bb_pos+e)+t):null}summaryContextLength(){const t=this.bb.__offset(this.bb_pos,10);return t?this.bb.__vector_len(this.bb_pos+t):0}summaryContextArray(){const t=this.bb.__offset(this.bb_pos,10);return t?new Uint8Array(this.bb.bytes().buffer,this.bb.bytes().byteOffset+this.bb.__vector(this.bb_pos+t),this.bb.__vector_len(this.bb_pos+t)):null}summaryTimePeriod(t){const e=this.bb.__offset(this.bb_pos,12);return e?(t||new H).__init(this.bb_pos+e,this.bb):null}periodsOfInterest(t,e){const i=this.bb.__offset(this.bb_pos,14);return i?(e||new H).__init(this.bb.__vector(this.bb_pos+i)+8*t,this.bb):null}periodsOfInterestLength(){const t=this.bb.__offset(this.bb_pos,14);return t?this.bb.__vector_len(this.bb_pos+t):0}now(){const t=this.bb.__offset(this.bb_pos,16);return t?this.bb.readUint32(this.bb_pos+t):null}numResults(){const t=this.bb.__offset(this.bb_pos,18);return t?this.bb.readUint16(this.bb_pos+t):0}locale(t){const e=this.bb.__offset(this.bb_pos,20);return e?this.bb.__string(this.bb_pos+e,t):null}tempUnits(){const t=this.bb.__offset(this.bb_pos,22);return t?this.bb.readUint8(this.bb_pos+t):ae.UNKNOWN}windUnits(){const t=this.bb.__offset(this.bb_pos,24);return t?this.bb.readUint8(this.bb_pos+t):re.UNKNOWN}precipUnits(){const t=this.bb.__offset(this.bb_pos,26);return t?this.bb.readUint8(this.bb_pos+t):se.UNKNOWN}distanceUnits(){const t=this.bb.__offset(this.bb_pos,28);return t?this.bb.readUint8(this.bb_pos+t):ie.UNKNOWN}pressureUnits(){const t=this.bb.__offset(this.bb_pos,30);return t?this.bb.readUint8(this.bb_pos+t):ne.UNKNOWN}static startForecastSummaryRequest(t){t.startObject(14);}static addWeather(t,e){t.addFieldOffset(0,e,0);}static addLatitude(t,e){t.addFieldFloat32(1,e,0);}static addLongitude(t,e){t.addFieldFloat32(2,e,0);}static addSummaryContext(t,e){t.addFieldOffset(3,e,0);}static createSummaryContextVector(t,e){t.startVector(1,e.length,1);for(let i=e.length-1;i>=0;i--)t.addInt8(e[i]);return t.endVector()}static startSummaryContextVector(t,e){t.startVector(1,e,1);}static addSummaryTimePeriod(t,e){t.addFieldStruct(4,e,0);}static addPeriodsOfInterest(t,e){t.addFieldOffset(5,e,0);}static startPeriodsOfInterestVector(t,e){t.startVector(8,e,4);}static addNow(t,e){t.addFieldInt32(6,e,null);}static addNumResults(t,e){t.addFieldInt16(7,e,0);}static addLocale(t,e){t.addFieldOffset(8,e,0);}static addTempUnits(t,e){t.addFieldInt8(9,e,ae.UNKNOWN);}static addWindUnits(t,e){t.addFieldInt8(10,e,re.UNKNOWN);}static addPrecipUnits(t,e){t.addFieldInt8(11,e,se.UNKNOWN);}static addDistanceUnits(t,e){t.addFieldInt8(12,e,ie.UNKNOWN);}static addPressureUnits(t,e){t.addFieldInt8(13,e,ne.UNKNOWN);}static endForecastSummaryRequest(t){return t.endObject()}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.CLEAR=1]="CLEAR",t[t.START=2]="START",t[t.STOP=3]="STOP",t[t.START_STOP=4]="START_STOP",t[t.STOP_START=5]="STOP_START",t[t.CONSTANT=6]="CONSTANT";}(be||(be={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.NORMAL=1]="NORMAL",t[t.LOW=2]="LOW",t[t.HIGH=3]="HIGH";}(de||(de={}));class Ge{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsMonthWeatherStatistics(t,e){return (e||new Ge).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsMonthWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new Ge).__init(t.readInt32(t.position())+t.position(),t)}month(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.readInt8(this.bb_pos+t):0}precipitationProbability(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint8(this.bb_pos+t):0}precipitationAverage(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.readFloat32(this.bb_pos+t):0}precipitationQuantiles(t){const e=this.bb.__offset(this.bb_pos,10);return e?(t||new P).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}snowfallAverage(){const t=this.bb.__offset(this.bb_pos,12);return t?this.bb.readFloat32(this.bb_pos+t):0}snowfallQuantiles(t){const e=this.bb.__offset(this.bb_pos,14);return e?(t||new P).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}temperature(t){const e=this.bb.__offset(this.bb_pos,16);return e?(t||new M).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}static startMonthWeatherStatistics(t){t.startObject(7);}static addMonth(t,e){t.addFieldInt8(0,e,0);}static addPrecipitationProbability(t,e){t.addFieldInt8(1,e,0);}static addPrecipitationAverage(t,e){t.addFieldFloat32(2,e,0);}static addPrecipitationQuantiles(t,e){t.addFieldOffset(3,e,0);}static addSnowfallAverage(t,e){t.addFieldFloat32(4,e,0);}static addSnowfallQuantiles(t,e){t.addFieldOffset(5,e,0);}static addTemperature(t,e){t.addFieldOffset(6,e,0);}static endMonthWeatherStatistics(t){return t.endObject()}}class je{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsMonthlyWeatherStatistics(t,e){return (e||new je).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsMonthlyWeatherStatistics(t,e){return t.setPosition(t.position()+4),(e||new je).__init(t.readInt32(t.position())+t.position(),t)}metadata(t){const e=this.bb.__offset(this.bb_pos,4);return e?(t||new d).__init(this.bb.__indirect(this.bb_pos+e),this.bb):null}baselineStart(){const t=this.bb.__offset(this.bb_pos,6);return t?this.bb.readUint32(this.bb_pos+t):0}months(t,e){const i=this.bb.__offset(this.bb_pos,8);return i?(e||new Ge).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}monthsLength(){const t=this.bb.__offset(this.bb_pos,8);return t?this.bb.__vector_len(this.bb_pos+t):0}static startMonthlyWeatherStatistics(t){t.startObject(3);}static addMetadata(t,e){t.addFieldOffset(0,e,0);}static addBaselineStart(t,e){t.addFieldInt32(1,e,0);}static addMonths(t,e){t.addFieldOffset(2,e,0);}static createMonthsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startMonthsVector(t,e){t.startVector(4,e,4);}static endMonthlyWeatherStatistics(t){return t.endObject()}static createMonthlyWeatherStatistics(t,e,i,s){return je.startMonthlyWeatherStatistics(t),je.addMetadata(t,e),je.addBaselineStart(t,i),je.addMonths(t,s),je.endMonthlyWeatherStatistics(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.FIRST_AT=1]="FIRST_AT",t[t.SECOND_AT=2]="SECOND_AT";}(_e||(_e={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.AIR_PRESSURE_DETAILS=1]="AIR_PRESSURE_DETAILS",t[t.AIR_QUALITY_DETAILS=2]="AIR_QUALITY_DETAILS",t[t.HUMIDITY_DETAILS=3]="HUMIDITY_DETAILS",t[t.MOON_DETAILS=4]="MOON_DETAILS",t[t.PRECIPITATION_DETAILS=5]="PRECIPITATION_DETAILS",t[t.PRECIPITATION_TREND_DETAIL=6]="PRECIPITATION_TREND_DETAIL",t[t.SEVERE_WEATHER=7]="SEVERE_WEATHER",t[t.SUNRISE_SUNSET_DETAILS=8]="SUNRISE_SUNSET_DETAILS",t[t.TEMPERATURE_DETAILS=9]="TEMPERATURE_DETAILS",t[t.TEMPERATURE_FEELS_LIKE_DETAILS=10]="TEMPERATURE_FEELS_LIKE_DETAILS",t[t.TEMPERATURE_TREND_DETAIL=11]="TEMPERATURE_TREND_DETAIL",t[t.TRENDS=12]="TRENDS",t[t.UV_DETAILS=13]="UV_DETAILS",t[t.VISIBILITY_DETAILS=14]="VISIBILITY_DETAILS",t[t.WIND_DETAILS=15]="WIND_DETAILS";}(ce||(ce={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.NOT_AVAILABLE=1]="NOT_AVAILABLE",t[t.C6H6=2]="C6H6",t[t.NH3=3]="NH3",t[t.NMHC=4]="NMHC",t[t.NO=5]="NO",t[t.NO2=6]="NO2",t[t.NOX=7]="NOX",t[t.OZONE=8]="OZONE",t[t.PM2_5=9]="PM2_5",t[t.SO2=10]="SO2",t[t.PM10=11]="PM10",t[t.CO=12]="CO",t[t.TRS=13]="TRS";}(he||(he={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.WIDESPREAD=1]="WIDESPREAD",t[t.SCATTERED=2]="SCATTERED",t[t.ISOLATED=3]="ISOLATED";}(pe||(pe={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.CLEAR=1]="CLEAR",t[t.RAIN=2]="RAIN",t[t.SNOW=3]="SNOW",t[t.SLEET=4]="SLEET",t[t.HAIL=5]="HAIL",t[t.PRECIPITATION=6]="PRECIPITATION",t[t.MIXED=7]="MIXED";}(le||(le={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.NONE=1]="NONE",t[t.SHELTER=2]="SHELTER",t[t.EVACUATE=3]="EVACUATE",t[t.PREPARE=4]="PREPARE",t[t.EXECUTE=5]="EXECUTE",t[t.AVOID=6]="AVOID",t[t.MONITOR=7]="MONITOR",t[t.ASSESS=8]="ASSESS",t[t.ALL_CLEAR=9]="ALL_CLEAR";}(ue||(ue={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.APPLE_INTERNAL=1]="APPLE_INTERNAL",t[t.MODELED=2]="MODELED",t[t.STATION=3]="STATION";}(fe||(fe={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.LOW=1]="LOW",t[t.HIGH=2]="HIGH";}(me||(me={})),function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.PARTS_PER_BILLION=1]="PARTS_PER_BILLION",t[t.MICROGRAMS_PER_CUBIC_METER=2]="MICROGRAMS_PER_CUBIC_METER";}(ye||(ye={}));class Ke{bb=null;bb_pos=0;__init(t,e){return this.bb_pos=t,this.bb=e,this}static getRootAsWeatherCollection(t,e){return (e||new Ke).__init(t.readInt32(t.position())+t.position(),t)}static getSizePrefixedRootAsWeatherCollection(t,e){return t.setPosition(t.position()+4),(e||new Ke).__init(t.readInt32(t.position())+t.position(),t)}elements(t,e){const i=this.bb.__offset(this.bb_pos,4);return i?(e||new Be).__init(this.bb.__indirect(this.bb.__vector(this.bb_pos+i)+4*t),this.bb):null}elementsLength(){const t=this.bb.__offset(this.bb_pos,4);return t?this.bb.__vector_len(this.bb_pos+t):0}static startWeatherCollection(t){t.startObject(1);}static addElements(t,e){t.addFieldOffset(0,e,0);}static createElementsVector(t,e){t.startVector(4,e.length,4);for(let i=e.length-1;i>=0;i--)t.addOffset(e[i]);return t.endVector()}static startElementsVector(t,e){t.startVector(4,e,4);}static endWeatherCollection(t){return t.endObject()}static createWeatherCollection(t,e){return Ke.startWeatherCollection(t),Ke.addElements(t,e),Ke.endWeatherCollection(t)}}!function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.AIR_QUALITY=1]="AIR_QUALITY",t[t.CLOUD_COVER=2]="CLOUD_COVER",t[t.HUMIDITY=3]="HUMIDITY",t[t.PRECIPITATION=4]="PRECIPITATION",t[t.TEMPERATURE=5]="TEMPERATURE",t[t.UV=6]="UV",t[t.WIND=7]="WIND",t[t.LIGHTNING=8]="LIGHTNING",t[t.MOON=9]="MOON",t[t.STORM=10]="STORM",t[t.SUN=11]="SUN",t[t.TRENDS=12]="TRENDS",t[t.VISIBILITY=13]="VISIBILITY",t[t.FEELS_LIKE_TEMPERATURE=14]="FEELS_LIKE_TEMPERATURE",t[t.TIDE=15]="TIDE",t[t.MARINE=16]="MARINE",t[t.SNOW=17]="SNOW";}(Ie||(Ie={}));var ze={enums:{Certainty:{type:"ubyte",values:{UNKNOWN:0,OBSERVED:1,LIKELY:2,POSSIBLE:3,UNLIKELY:4}},ComparisonTrend:{type:"ubyte",values:{UNKNOWN:0,MUCH_WORSE:1,WORSE:2,SAME:3,BETTER:4,MUCH_BETTER:5}},Severity:{type:"ubyte",values:{UNKNOWN:0,EXTREME:1,SEVERE:2,MODERATE:3,MINOR:4}},SignificanceType:{type:"ubyte",values:{UNKNOWN:0,WATCH:1,BULLETIN:2,EMERGENCY:3,EXTREME:4,FORECAST:5,LOCAL_ALERTS:6,MESSAGE:7,OUTLOOK:8,REPORT:9,STATEMENT:10,WARNING:11,ADVISORY:12}},Urgency:{type:"ubyte",values:{UNKNOWN:0,IMMEDIATE:1,EXPECTED:2,FUTURE:3,PAST:4}},ForecastSummaryContext:{type:"ubyte",values:{CONDITONS_OUTLOOK:0,OUTDOOR_SAFETY:1}},WeatherHighlightParameterType:{type:"ubyte",values:{DAY:0,HOUR:1,TIME_OF_DAY:2,DAY_TIME_OF_DAY:3,AIR_PRESSURE:4,DISTANCE:5,INDEX:6,MOON_PHASE:7,PERCENTAGE:8,PRECIPITATION_AMOUNT:9,PRECIPITATION_RATE:10,SNOW_AMOUNT:11,SNOW_RATE:12,TEMPERATURE:13,VISIBILITY_DISTANCE:14,WIND_DIRECTION:15,WIND_SPEED:16}},ResponseType:{type:"ubyte",values:{UNKNOWN:0,NONE:1,SHELTER:2,EVACUATE:3,PREPARE:4,EXECUTE:5,AVOID:6,MONITOR:7,ASSESS:8,ALL_CLEAR:9}},ChangeDirection:{type:"ubyte",values:{UNKNOWN:0,STEADY:1,INC:2,DEC:3}},ComparisonBaselineType:{type:"ubyte",values:{UNKNOWN:0,MEAN:1}},ComparisonCondition:{type:"ubyte",values:{UNKNOWN:0,TEMPERATURE_MIN:1,TEMPERATURE_MAX:2,PRECIPITATION:3,SNOW:4,UVI:5}},ConditionCode:{type:"ubyte",values:{UNKNOWN:0,CLEAR:1,BLIZZARD:2,BLOWING_DUST:3,BLOWING_SNOW:4,BREEZY:5,CLOUDY:6,DRIZZLE:7,FLURRIES:8,FOGGY:9,FREEZING_DRIZZLE:10,FREEZING_RAIN:11,FRIGID:12,HAIL:13,HAZE:14,HEAVY_RAIN:15,HEAVY_SNOW:16,HOT:17,HURRICANE:18,ISOLATED_SHOWERS:19,ISOLATED_SNOW_SHOWERS:20,ISOLATED_THUNDERSTORMS:21,MOSTLY_CLEAR:22,MOSTLY_CLOUDY:23,PARTLY_CLOUDY:24,RAIN:25,SCATTERED_SHOWERS:26,SCATTERED_SNOW_SHOWERS:27,SCATTERED_THUNDERSTORMS:28,SLEET:29,SMOKY:30,SNOW:31,STRONG_STORMS:32,SUN_FLURRIES:33,SUN_SHOWERS:34,THUNDERSTORMS:35,TROPICAL_STORM:36,WINDY:37,WINTRY_MIX:38}},ConditionType:{type:"ubyte",values:{UNKNOWN:0,CLEAR:1,HAIL:2,POSSIBLE_HAIL:3,SLEET:4,POSSIBLE_SLEET:5,HEAVY_RAIN:6,RAIN:7,DRIZZLE:8,POSSIBLE_DRIZZLE:9,HEAVY_SNOW:10,SNOW:11,FLURRIES:12,POSSIBLE_FLURRIES:13}},Deviation:{type:"ubyte",values:{UNKNOWN:0,MUCH_HIGHER:1,HIGHER:2,NORMAL:3,LOWER:4,MUCH_LOWER:5}},DistanceUnits:{type:"ubyte",values:{UNKNOWN:0,IMPERIAL:1,METRIC:2}},ForecastToken:{type:"ubyte",values:{UNKNOWN:0,CLEAR:1,START:2,STOP:3,START_STOP:4,STOP_START:5,CONSTANT:6}},ImportanceType:{type:"ubyte",values:{UNKNOWN:0,NORMAL:1,LOW:2,HIGH:3}},MoonPhase:{type:"ubyte",values:{UNKNOWN:0,NEW:1,WAXING_CRESCENT:2,FIRST_QUARTER:3,WAXING_GIBBOUS:4,FULL:5,WANING_GIBBOUS:6,THIRD_QUARTER:7,WANING_CRESCENT:8}},ParameterType:{type:"ubyte",values:{UNKNOWN:0,FIRST_AT:1,SECOND_AT:2}},Placement:{type:"ubyte",values:{UNKNOWN:0,AIR_PRESSURE_DETAILS:1,AIR_QUALITY_DETAILS:2,HUMIDITY_DETAILS:3,MOON_DETAILS:4,PRECIPITATION_DETAILS:5,PRECIPITATION_TREND_DETAIL:6,SEVERE_WEATHER:7,SUNRISE_SUNSET_DETAILS:8,TEMPERATURE_DETAILS:9,TEMPERATURE_FEELS_LIKE_DETAILS:10,TEMPERATURE_TREND_DETAIL:11,TRENDS:12,UV_DETAILS:13,VISIBILITY_DETAILS:14,WIND_DETAILS:15}},PollutantType:{type:"ubyte",values:{UNKNOWN:0,NOT_AVAILABLE:1,C6H6:2,NH3:3,NMHC:4,NO:5,NO2:6,NOX:7,OZONE:8,PM2_5:9,SO2:10,PM10:11,CO:12,TRS:13}},PrecipitationOrganization:{type:"ubyte",values:{UNKNOWN:0,WIDESPREAD:1,SCATTERED:2,ISOLATED:3}},PrecipitationType:{type:"ubyte",values:{UNKNOWN:0,CLEAR:1,RAIN:2,SNOW:3,SLEET:4,HAIL:5,PRECIPITATION:6,MIXED:7}},PrecipitationUnits:{type:"ubyte",values:{UNKNOWN:0,INCHES:1,METRIC:2}},PressureTrend:{type:"ubyte",values:{UNKNOWN:0,RISING:1,FALLING:2,STEADY:3}},PressureUnits:{type:"ubyte",values:{UNKNOWN:0,MILLIBAR:1,IN_HG:2,MM_HG:3,HECTOPASCALS:4,KILOPASCALS:5}},SourceType:{type:"ubyte",values:{UNKNOWN:0,APPLE_INTERNAL:1,MODELED:2,STATION:3}},TemperatureUnits:{type:"ubyte",values:{UNKNOWN:0,CELSIUS:1,FAHRENHEIT:2}},TideEventType:{type:"ubyte",values:{UNKNOWN:0,LOW:1,HIGH:2}},UnitType:{type:"ubyte",values:{UNKNOWN:0,PARTS_PER_BILLION:1,MICROGRAMS_PER_CUBIC_METER:2}},WeatherCondition:{type:"ubyte",values:{UNKNOWN:0,AIR_QUALITY:1,CLOUD_COVER:2,HUMIDITY:3,PRECIPITATION:4,TEMPERATURE:5,UV:6,WIND:7,LIGHTNING:8,MOON:9,STORM:10,SUN:11,TRENDS:12,VISIBILITY:13,FEELS_LIKE_TEMPERATURE:14,TIDE:15,MARINE:16,SNOW:17}},WeatherEventType:{type:"ubyte",values:{UNKNOWN:0,PRECIPITATION:1}},WindUnits:{type:"ubyte",values:{UNKNOWN:0,MILES_PER_HOUR:1,KILOMETERS_PER_HOUR:2,METERS_PER_SEC:3,BEAUFORT:4,KNOTS:5}}},tables:{ForecastMinute:[{name:"startTime",type:"uint"},{name:"precipitationChance",type:"byte"},{name:"precipitationIntensity",type:"float"},{name:"perceivedPrecipitationIntensity",type:"float"}],UUID:[{name:"bytes",type:"ubyte",vector:true}],AirQuality:[{name:"metadata",type:"Metadata"},{name:"categoryIndex",type:"ubyte"},{name:"index",type:"ushort"},{name:"isSignificant",type:"bool"},{name:"pollutants",type:"Pollutant",vector:true},{name:"previousDayComparison",type:"ComparisonTrend"},{name:"primaryPollutant",type:"PollutantType"},{name:"scale",type:"string"}],Article:[{name:"id",type:"string"},{name:"supportedStorefronts",type:"string",vector:true},{name:"alertIds",type:"UUID",vector:true},{name:"phenomena",type:"string",vector:true},{name:"headlineOverride",type:"string"},{name:"locale",type:"string"},{name:"cta",type:"CallToAction"}],CallToAction:[{name:"label",type:"string"},{name:"url",type:"string"}],Condition:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint",optional:true},{name:"forecastToken",type:"ForecastToken"},{name:"beginCondition",type:"ConditionType"},{name:"endCondition",type:"ConditionType"},{name:"parameters",type:"Parameter",vector:true}],DataNotice:[{name:"title",type:"string"},{name:"subtitle",type:"string"},{name:"symbolName",type:"string"},{name:"learnMoreUrl",type:"string"},{name:"noticeId",type:"string"}],EventText:[{name:"language",type:"string"},{name:"message",type:"string"}],HistoricalComparison:[{name:"condition",type:"ComparisonCondition"},{name:"currentValue",type:"float"},{name:"baselineValue",type:"float"},{name:"deviation",type:"Deviation"},{name:"baselineType",type:"ComparisonBaselineType"},{name:"baselineStartDate",type:"uint"}],HistoricalComparisons:[{name:"metadata",type:"Metadata"},{name:"comparisons",type:"HistoricalComparison",vector:true}],HourMarineConditions:[{name:"date",type:"uint"},{name:"primarySwell",type:"Swell"},{name:"waterTemperature",type:"float"}],HourTide:[{name:"date",type:"uint"},{name:"height",type:"float"}],HourlyMarineConditions:[{name:"metadata",type:"Metadata"},{name:"hours",type:"HourMarineConditions",vector:true},{name:"closestWaterLocation",type:"Location"}],Location:[{name:"latitude",type:"float"},{name:"longitude",type:"float"}],LocationInfo:[{name:"metadata",type:"Metadata"},{name:"preciseName",type:"string"},{name:"countryCode",type:"string"},{name:"timeZone",type:"string"},{name:"primaryName",type:"string"},{name:"secondaryName",type:"string"}],Metadata:[{name:"attributionUrl",type:"string"},{name:"expireTime",type:"uint"},{name:"language",type:"string"},{name:"latitude",type:"float"},{name:"longitude",type:"float"},{name:"providerLogo",type:"string"},{name:"providerName",type:"string"},{name:"readTime",type:"uint"},{name:"reportedTime",type:"uint",optional:true},{name:"temporarilyUnavailable",type:"bool"},{name:"sourceType",type:"SourceType"}],Parameter:[{name:"type",type:"ParameterType"},{name:"date",type:"uint"}],Pollutant:[{name:"pollutantType",type:"PollutantType"},{name:"amount",type:"float"},{name:"units",type:"UnitType"}],Swell:[{name:"height",type:"float"},{name:"direction",type:"float"},{name:"timeIntervalSeconds",type:"ubyte"}],TideEvent:[{name:"date",type:"uint"},{name:"height",type:"float"},{name:"eventType",type:"TideEventType"}],TideEvents:[{name:"metadata",type:"Metadata"},{name:"events",type:"TideEvent",vector:true},{name:"hours",type:"HourTide",vector:true},{name:"tideStationName",type:"string"},{name:"closestWaterLocation",type:"Location"}],TrendDeviation:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"maxTemperatureChange",type:"ChangeDirection"},{name:"minTemperatureChange",type:"ChangeDirection"},{name:"dayPrecipitationChange",type:"ChangeDirection"},{name:"nightPrecipitationChange",type:"ChangeDirection"}],WeatherAlertCollectionData:[{name:"metadata",type:"Metadata"},{name:"detailsUrl",type:"string"},{name:"alerts",type:"WeatherAlertSummary",vector:true}],WeatherAlertSummary:[{name:"id",type:"UUID"},{name:"areaId",type:"string"},{name:"areaName",type:"string"},{name:"attributionUrl",type:"string"},{name:"countryCode",type:"string"},{name:"description",type:"string"},{name:"token",type:"string"},{name:"effectiveTime",type:"uint"},{name:"expireTime",type:"uint"},{name:"issuedTime",type:"uint"},{name:"eventOnsetTime",type:"uint",optional:true},{name:"eventEndTime",type:"uint",optional:true},{name:"detailsUrl",type:"string"},{name:"phenomenon",type:"string"},{name:"severity",type:"Severity"},{name:"significance",type:"SignificanceType"},{name:"source",type:"string"},{name:"eventSource",type:"string"},{name:"urgency",type:"Urgency"},{name:"certainty",type:"Certainty"},{name:"importance",type:"ImportanceType"},{name:"responses",type:"ResponseType",vector:true},{name:"area",type:"string"},{name:"eventTexts",type:"EventText",vector:true}],WeatherChanges:[{name:"metadata",type:"Metadata"},{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"changes",type:"TrendDeviation",vector:true}],WeatherHighlights:[{name:"metadata",type:"Metadata"},{name:"locale",type:"string"},{name:"tempUnits",type:"TemperatureUnits"},{name:"windUnits",type:"WindUnits"},{name:"precipUnits",type:"PrecipitationUnits"},{name:"distanceUnits",type:"DistanceUnits"},{name:"pressureUnits",type:"PressureUnits"},{name:"statements",type:"WeatherHighlightsStatement",vector:true},{name:"highlightsVersion",type:"string"}],WeatherHighlightsStatement:[{name:"statementText",type:"string"},{name:"symbolNames",type:"string",vector:true},{name:"conditions",type:"WeatherCondition",vector:true},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"},{name:"detailsUrl",type:"string"},{name:"originalStatements",type:"string",vector:true},{name:"statementReasons",type:"string",vector:true},{name:"priority",type:"float"}],Quantiles:[{name:"p10",type:"float"},{name:"p50",type:"float"},{name:"p90",type:"float"}],Range:[{name:"min",type:"float"},{name:"max",type:"float"}],HourlyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"hours",type:"HourOfYearWeatherStatistics",vector:true}],HourOfYearWeatherStatistics:[{name:"hourOfYear",type:"short"},{name:"temperature",type:"Quantiles"}],DailySummary:[{name:"metadata",type:"Metadata"},{name:"startDate",type:"uint"},{name:"endDate",type:"uint"},{name:"days",type:"DaySummary",vector:true}],DaySummary:[{name:"date",type:"uint"},{name:"temperatureMin",type:"float"},{name:"temperatureMax",type:"float"},{name:"precipitationAmount",type:"float"},{name:"snowfallAmount",type:"float"}],ForecastSummary:[{name:"createdAt",type:"uint"},{name:"statements",type:"ForecastSummaryStatement",vector:true}],ForecastSummaryStatement:[{name:"statementText",type:"string"},{name:"conditions",type:"WeatherCondition",vector:true},{name:"symbolNames",type:"string",vector:true}],WeatherHighlightsResponse:[{name:"statements",type:"WeatherHighlightsResponseStatement",vector:true},{name:"highlightsVersion",type:"string"},{name:"expirationTime",type:"uint"}],WeatherHighlightsResponseStatement:[{name:"token",type:"string"},{name:"symbolNames",type:"string",vector:true},{name:"conditions",type:"WeatherCondition",vector:true},{name:"parameters",type:"WeatherHighlightsResponseParameter",vector:true},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"}],WeatherHighlightsResponseParameter:[{name:"token",type:"string"},{name:"value",type:"float"},{name:"type",type:"WeatherHighlightParameterType"}],Weather:[{name:"airQuality",type:"AirQuality"},{name:"currentWeather",type:"CurrentWeatherData"},{name:"forecastDaily",type:"DailyForecastData"},{name:"forecastHourly",type:"HourlyForecastData"},{name:"forecastPeriodic",type:"PeriodicForecasts"},{name:"forecastNextHour",type:"NextHourForecastData"},{name:"historicalComparisons",type:"HistoricalComparisons"},{name:"weatherChanges",type:"WeatherChanges"},{name:"forecastHighlights",type:"WeatherHighlights"},{name:"weatherAlerts",type:"WeatherAlertCollectionData"},{name:"locationInfo",type:"LocationInfo"},{name:"marineForecast",type:"HourlyMarineConditions"},{name:"tideEvents",type:"TideEvents"},{name:"dataNotice",type:"DataNotice"},{name:"news",type:"News"},{name:"weatherEvents",type:"WeatherEvents"}],CurrentWeatherData:[{name:"metadata",type:"Metadata"},{name:"conditionCode",type:"ConditionCode",vector:true},{name:"asOf",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"daylight",type:"bool"},{name:"humidity",type:"byte"},{name:"perceivedPrecipitationIntensity",type:"float"},{name:"precipitationAmountNext1hByType",type:"PrecipitationTypeRange",vector:true},{name:"precipitationAmountNext6hByType",type:"PrecipitationTypeRange",vector:true},{name:"precipitationAmountNext24hByType",type:"PrecipitationTypeRange",vector:true},{name:"precipitationAmountPrevious1hByType",type:"PrecipitationTypeRange",vector:true},{name:"precipitationAmountPrevious6hByType",type:"PrecipitationTypeRange",vector:true},{name:"precipitationAmountPrevious24hByType",type:"PrecipitationTypeRange",vector:true},{name:"snowfallAmountNext1h",type:"PrecipitationRange"},{name:"snowfallAmountNext6h",type:"PrecipitationRange"},{name:"snowfallAmountNext24h",type:"PrecipitationRange"},{name:"snowfallAmountPrevious1h",type:"PrecipitationRange"},{name:"snowfallAmountPrevious6h",type:"PrecipitationRange"},{name:"snowfallAmountPrevious24h",type:"PrecipitationRange"},{name:"precipitationIntensity",type:"float"},{name:"pressure",type:"float"},{name:"pressureTrend",type:"PressureTrend"},{name:"temperature",type:"float"},{name:"temperatureApparent",type:"float"},{name:"temperatureDewPoint",type:"float"},{name:"uvIndex",type:"ubyte"},{name:"visibility",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGust",type:"float"},{name:"windSpeed",type:"float"},{name:"unknown34",type:"ubyte"}],DailyForecastData:[{name:"metadata",type:"Metadata"},{name:"days",type:"DayWeatherConditions",vector:true}],DayPartForecast:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"conditionCode",type:"ConditionCode",vector:true},{name:"humidity",type:"byte"},{name:"humidityMax",type:"byte"},{name:"humidityMin",type:"byte"},{name:"precipitationAmountByType",type:"PrecipitationTypeRange",vector:true},{name:"snowfallAmount",type:"PrecipitationRange"},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType",vector:true},{name:"temperatureMax",type:"float"},{name:"temperatureMin",type:"float"},{name:"visibilityMax",type:"float"},{name:"visibilityMin",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGustSpeedMax",type:"float"},{name:"windSpeed",type:"float"},{name:"windSpeedMax",type:"float"},{name:"precipitationIntensityMax",type:"float"},{name:"perceivedPrecipitationIntensityMax",type:"float"},{name:"uvIndexMin",type:"ubyte"},{name:"uvIndexMax",type:"ubyte"},{name:"temperatureApparentMin",type:"float"},{name:"temperatureApparentMax",type:"float"},{name:"daylight",type:"bool"},{name:"unknown30",type:"ubyte"}],DayWeatherConditions:[{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"conditionCode",type:"ConditionCode",vector:true},{name:"humidityMax",type:"byte"},{name:"humidityMin",type:"byte"},{name:"maxUvIndex",type:"ubyte"},{name:"moonPhase",type:"MoonPhase"},{name:"moonrise",type:"uint",optional:true},{name:"moonset",type:"uint",optional:true},{name:"precipitationAmountByType",type:"PrecipitationTypeRange",vector:true},{name:"snowfallAmount",type:"PrecipitationRange"},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType",vector:true},{name:"solarMidnight",type:"uint",optional:true},{name:"solarNoon",type:"uint",optional:true},{name:"sunrise",type:"uint",optional:true},{name:"sunriseCivil",type:"uint",optional:true},{name:"sunriseNautical",type:"uint",optional:true},{name:"sunriseAstronomical",type:"uint",optional:true},{name:"sunset",type:"uint",optional:true},{name:"sunsetCivil",type:"uint",optional:true},{name:"sunsetNautical",type:"uint",optional:true},{name:"sunsetAstronomical",type:"uint",optional:true},{name:"temperatureMax",type:"float"},{name:"temperatureMaxTime",type:"uint",optional:true},{name:"temperatureMin",type:"float"},{name:"temperatureMinTime",type:"uint",optional:true},{name:"windGustSpeedMax",type:"float"},{name:"windSpeedAvg",type:"float"},{name:"windSpeedMax",type:"float"},{name:"visibilityMax",type:"float"},{name:"visibilityMin",type:"float"},{name:"daytimeForecast",type:"DayPartForecast"},{name:"overnightForecast",type:"DayPartForecast"},{name:"restOfDayForecast",type:"DayPartForecast"},{name:"unknown36",type:"ubyte"}],ForecastPeriodSummary:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint",optional:true},{name:"condition",type:"PrecipitationType",vector:true},{name:"precipitationChance",type:"byte"},{name:"precipitationIntensity",type:"float"}],HourWeatherConditions:[{name:"forecastStart",type:"uint"},{name:"cloudCover",type:"byte"},{name:"cloudCoverLowAltPct",type:"byte"},{name:"cloudCoverMidAltPct",type:"byte"},{name:"cloudCoverHighAltPct",type:"byte"},{name:"conditionCode",type:"ConditionCode",vector:true},{name:"daylight",type:"bool"},{name:"humidity",type:"byte"},{name:"perceivedPrecipitationIntensity",type:"float"},{name:"precipitationAmount",type:"PrecipitationRange"},{name:"precipitationIntensity",type:"float"},{name:"precipitationChance",type:"byte"},{name:"precipitationType",type:"PrecipitationType",vector:true},{name:"pressure",type:"float"},{name:"pressureTrend",type:"PressureTrend"},{name:"snowfallIntensity",type:"float"},{name:"snowfallAmount",type:"PrecipitationRange"},{name:"temperature",type:"float"},{name:"temperatureApparent",type:"float"},{name:"temperatureDewPoint",type:"float"},{name:"uvIndex",type:"ubyte"},{name:"visibility",type:"float"},{name:"windDirection",type:"ushort"},{name:"windGust",type:"float"},{name:"windSpeed",type:"float"},{name:"unknown26",type:"ubyte"}],HourlyForecastData:[{name:"metadata",type:"Metadata"},{name:"hours",type:"HourWeatherConditions",vector:true}],News:[{name:"metadata",type:"Metadata"},{name:"placements",type:"NewsPlacement",vector:true}],NewsPlacement:[{name:"priority",type:"ubyte"},{name:"articles",type:"Article",vector:true},{name:"placement",type:"Placement",vector:true}],NextHourForecastData:[{name:"metadata",type:"Metadata"},{name:"condition",type:"Condition",vector:true},{name:"summary",type:"ForecastPeriodSummary",vector:true},{name:"forecastStart",type:"uint"},{name:"forecastEnd",type:"uint"},{name:"minutes",type:"ForecastMinute",vector:true}],PeriodicForecast:[{name:"periodLength",type:"ubyte"},{name:"periods",type:"DayPartForecast",vector:true}],PeriodicForecasts:[{name:"metadata",type:"Metadata"},{name:"forecasts",type:"PeriodicForecast",vector:true}],PrecipitationEventDetails:[{name:"precipitationType",type:"PrecipitationType",vector:true},{name:"precipitationChance",type:"byte"},{name:"organization",type:"PrecipitationOrganization",vector:true},{name:"totalAmount",type:"PrecipitationRange"},{name:"totalSnowAmount",type:"PrecipitationRange"},{name:"precipitationIntensity",type:"float"},{name:"precipitationIntensityMax",type:"float"},{name:"perceivedPrecipitationIntensity",type:"float"},{name:"perceivedPrecipitationIntensityMax",type:"float"}],PrecipitationRange:[{name:"expected",type:"float"},{name:"minimum",type:"float"},{name:"maximum",type:"float"}],PrecipitationTypeRange:[{name:"precipitationType",type:"PrecipitationType",vector:true},{name:"expected",type:"float"},{name:"minimum",type:"float"},{name:"maximum",type:"float"}],WeatherEvent:[{name:"eventType",type:"WeatherEventType"},{name:"startTime",type:"uint"},{name:"endTime",type:"uint"},{name:"summaryText",type:"string"},{name:"detailText",type:"string"},{name:"area",type:"string"},{name:"precipitationDetails",type:"PrecipitationEventDetails"}],WeatherEvents:[{name:"metadata",type:"Metadata"},{name:"locale",type:"string"},{name:"events",type:"WeatherEvent",vector:true}],WeatherCollection:[{name:"elements",type:"Weather",vector:true}],DailyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"days",type:"DayOfYearWeatherStatistics",vector:true}],DayOfYearWeatherStatistics:[{name:"dayOfYear",type:"short"},{name:"temperature",type:"Range"},{name:"precipitationProbability",type:"ubyte"},{name:"precipitationAverage",type:"float"},{name:"precipitationQuantiles",type:"Quantiles"},{name:"snowfallAverage",type:"float"},{name:"snowfallQuantiles",type:"Quantiles"}],MonthlyWeatherStatistics:[{name:"metadata",type:"Metadata"},{name:"baselineStart",type:"uint"},{name:"months",type:"MonthWeatherStatistics",vector:true}],MonthWeatherStatistics:[{name:"month",type:"byte"},{name:"precipitationProbability",type:"ubyte"},{name:"precipitationAverage",type:"float"},{name:"precipitationQuantiles",type:"Quantiles"},{name:"snowfallAverage",type:"float"},{name:"snowfallQuantiles",type:"Quantiles"},{name:"temperature",type:"Range"}],ForecastSummaryRequest:[{name:"weather",type:"Weather"},{name:"latitude",type:"float"},{name:"longitude",type:"float"},{name:"summaryContext",type:"ForecastSummaryContext",vector:true},{name:"summaryTimePeriod",type:"TimePeriod"},{name:"periodsOfInterest",type:"TimePeriod",vector:true},{name:"now",type:"uint",optional:true},{name:"numResults",type:"ushort"},{name:"locale",type:"string"},{name:"tempUnits",type:"TemperatureUnits"},{name:"windUnits",type:"WindUnits"},{name:"precipUnits",type:"PrecipitationUnits"},{name:"distanceUnits",type:"DistanceUnits"},{name:"pressureUnits",type:"PressureUnits"}]},structs:{TimePeriod:[{name:"startTime",type:"uint"},{name:"endTime",type:"uint"}]}};const{decode:Ze,encode:Qe}=Kt("WK3",ze);var Xe=Object.freeze({__proto__:null,decode:Ze,encode:Qe}),ke=Object.freeze({__proto__:null,AirQuality:c,Article:l,CallToAction:h,get Certainty(){return s},get ChangeDirection(){return Qt},Codec:Xe,Common:tt,get ComparisonBaselineType(){return Xt},get ComparisonCondition(){return kt},get ComparisonTrend(){return i},Condition:f,get ConditionCode(){return $t},get ConditionType(){return qt},CurrentWeatherData:Oe,DailyForecastData:Ne,DailySummary:y,DailyWeatherStatistics:ge,DataNotice:I,DayOfYearWeatherStatistics:Pe,DayPartForecast:Re,DaySummary:m,DayWeatherConditions:Fe,get Deviation(){return ee},get DistanceUnits(){return ie},EventText:T,ForecastMinute:E,ForecastPeriodSummary:Ce,ForecastSummary:A,get ForecastSummaryContext(){return n},ForecastSummaryRequest:Ye,ForecastSummaryStatement:S,get ForecastToken(){return be},HistoricalComparison:O,HistoricalComparisons:R,HourMarineConditions:N,HourOfYearWeatherStatistics:g,HourTide:C,HourWeatherConditions:ve,HourlyForecastData:Ue,HourlyMarineConditions:U,HourlyWeatherStatistics:D,get ImportanceType(){return de},Location:v,LocationInfo:L,Metadata:d,MonthWeatherStatistics:Ge,MonthlyWeatherStatistics:je,get MoonPhase(){return te},News:Le,NewsPlacement:De,NextHourForecastData:Me,Parameter:u,get ParameterType(){return _e},PeriodicForecast:We,PeriodicForecasts:we,get Placement(){return ce},Pollutant:_,get PollutantType(){return he},PrecipitationEventDetails:He,get PrecipitationOrganization(){return pe},PrecipitationRange:Se,get PrecipitationType(){return le},PrecipitationTypeRange:Ae,get PrecipitationUnits(){return se},get PressureTrend(){return Jt},get PressureUnits(){return ne},Quantiles:P,Range:M,get ResponseType(){return ue},Schema:ze,get Severity(){return a},get SignificanceType(){return o},get SourceType(){return fe},Swell:F,get TemperatureUnits(){return ae},TideEvent:W,get TideEventType(){return me},TideEvents:w,TimePeriod:H,TrendDeviation:V,UUID:p,get UnitType(){return ye},get Urgency(){return r},Weather:Be,WeatherAlertCollectionData:B,WeatherAlertSummary:x,WeatherChanges:Y,WeatherCollection:Ke,get WeatherCondition(){return Ie},WeatherEvent:Ve,get WeatherEventType(){return oe},WeatherEvents:xe,get WeatherHighlightParameterType(){return b},WeatherHighlights:j,WeatherHighlightsResponse:Z,WeatherHighlightsResponseParameter:K,WeatherHighlightsResponseStatement:z,WeatherHighlightsStatement:G,get WindUnits(){return re}});

class Weather {
    static Name = "Weather";
    static Version = "0.3.0";
    static Author = "Virgil Clyne & 001";

    /**
     * 将 DSWRF（W/m²）估算为 UV Index（整数）
     * @param {number} dswrf - 向下短波辐射通量
     * @param {number} k - UV 占比系数，可选，默认 0.04
     * @returns {number} UV Index（四舍五入为整数）
     */
    static ConvertDSWRF(dswrf, k = 0.04) {
        Console.info("☑️ ConvertDSWRF");
        const uvIndex = Math.round((Math.max(dswrf, 0) * k) / 0.025); // 估算 UV Index
        //Console.debug(`UV Index: ${uvIndex}`);
        Console.info("✅ ConvertDSWRF");
        // 限制结果在 0~11，并四舍五入为整数
        return Math.min(uvIndex, 11);
    }

    /**
     * 将新的气象数组合并到原始气象数组
     * @param {array} to - 原始气象数组
     * @param {array} from - 新的气象数组
     * @returns {array} 原始气象数组
     */
    static mergeForecast(to = [], from = []) {
        let i = 0,
            j = 0;
        while (i < to.length) {
            const forecastStart = to[i].forecastStart;
            const newForecastStart = j < from.length ? from[j].forecastStart : Number.POSITIVE_INFINITY;

            if (forecastStart === newForecastStart) {
                //Console.debug(`${i}: ${newForecastStart} -> ${forecastStart}`);
                // 原地把 from[j] 的字段合入 to[i]（A 冲突字段保留 or 被覆盖，看你需要）
                if (Object.hasOwn(from[j], "daytimeForecast")) from[j].daytimeForecast = { ...to[i].daytimeForecast, ...from[j].daytimeForecast };
                if (Object.hasOwn(from[j], "overnightForecast")) from[j].overnightForecast = { ...to[i].overnightForecast, ...from[j].overnightForecast };
                if (Object.hasOwn(from[j], "restOfDayForecast")) from[j].restOfDayForecast = { ...to[i].restOfDayForecast, ...from[j].restOfDayForecast };
                Object.assign(to[i], from[j]); // 或者：Object.assign(to[i], {/* 自定义映射 */})
                i++;
                j++;
            } else if (newForecastStart < forecastStart) {
                //Console.debug(`${j}: ${newForecastStart} -> X`);
                j++; // 让 from 追上 to
            } else {
                //Console.debug(`${i}: X -> ${forecastStart}`);
                i++; // to 无匹配，保留 to[i]
            }
        }
        return to; // 可选：返回同一个引用
    }

    static ConvertWeatherCode(skycon) {
        switch (skycon) {
            // 晴天
            case "晴":
            case "CLEAR_DAY":
            case "CLEAR_NIGHT":
                return "CLEAR";

            // 多云相关
            case "多云":
            case "PARTLY_CLOUDY_DAY":
            case "PARTLY_CLOUDY_NIGHT":
                return "PARTLY_CLOUDY";
            case "少云":
                return "MOSTLY_CLEAR";
            case "晴间多云":
                return "PARTLY_CLOUDY";
            case "阴":
            case "CLOUDY":
                return "CLOUDY";

            // 风相关
            case "WIND":
                return "WINDY";

            // 雾霾相关
            case "薄雾":
            case "雾":
            case "浓雾":
            case "强浓雾":
            case "大雾":
            case "特强浓雾":
            case "FOG":
                return "FOGGY";
            case "霾":
            case "中度霾":
            case "重度霾":
            case "严重霾":
            case "LIGHT_HAZE":
            case "MODERATE_HAZE":
            case "HEAVY_HAZE":
                return "HAZE";

            // 沙尘相关(Apple 缺失 DUST/SAND 定义，暂用 HAZE 代替)
            case "扬沙":
            case "浮尘":
            case "沙尘暴":
            case "强沙尘暴":
            case "DUST":
            case "SAND":
                return "HAZE";

            // 降雨相关
            case "小雨":
            case "毛毛雨/细雨":
            case "LIGHT_RAIN":
                return "DRIZZLE";
            case "雨":
            case "阵雨":
            case "中雨":
            case "小到中雨":
            case "MODERATE_RAIN":
                return "RAIN";
            case "大雨":
            case "中到大雨":
                return "HEAVY_RAIN";
            case "暴雨":
            case "大暴雨":
            case "强降雨":
            case "特大暴雨":
            case "大到暴雨":
            case "暴雨到大暴雨":
            case "大暴雨到特大暴雨":
            case "极端降雨":
            case "HEAVY_RAIN":
                return "HEAVY_RAIN";
            case "雷阵雨":
            case "强雷阵雨":
            case "STORM_RAIN":
            case "雷阵雨伴有冰雹":
                return "THUNDERSTORMS";

            // 降雪相关
            case "小雪":
            case "LIGHT_SNOW":
                return "FLURRIES";
            case "雪":
            case "阵雪":
            case "中雪":
            case "小到中雪":
            case "MODERATE_SNOW":
                return "SNOW";
            case "大雪":
            case "中到大雪":
            case "HEAVY_SNOW":
                return "HEAVY_SNOW";
            case "暴雪":
            case "大到暴雪":
            case "STORM_SNOW":
                return "BLIZZARD";

            // 雨雪混合
            case "雨夹雪":
            case "雨雪天气":
            case "阵雨夹雪":
            case "冻雨":
                return "FREEZING_DRIZZLE";

            // 温度相关
            case "热":
            case "冷":

            // 未知
            case "未知":
            default:
                Console.debug(`skycon: ${skycon}`);
                return null;
        }
    }

    // 天气代码与分钟降水摘要均只在 WK3 FlatBuffer 中使用枚举向量。
    static ConditionValue(value, version, format) {
        switch (format) {
            case "json":
                return value;
            case "flatbuffer":
                switch (version) {
                    case "v2":
                        return value;
                    case "v3":
                        return [value];
                }
        }
        throw new RangeError(`Unsupported WeatherKit target: ${version}/${format}`);
    }

    static ConvertWeatherCodeField(skycon, version, format) {
        const conditionCode = Weather.ConvertWeatherCode(skycon);
        if (conditionCode == null) return {};
        return { conditionCode: Weather.ConditionValue(conditionCode, version, format) };
    }

    static ConvertPrecipitationAmount(precipitationAmount, version, format) {
        switch (format) {
            case "json":
                return precipitationAmount;
            case "flatbuffer":
                switch (version) {
                    case "v2":
                        return precipitationAmount;
                    case "v3":
                        if (!Number.isFinite(precipitationAmount)) return precipitationAmount;
                        return { expected: precipitationAmount, minimum: precipitationAmount, maximum: precipitationAmount };
                }
        }
        throw new RangeError(`Unsupported WeatherKit target: ${version}/${format}`);
    }

    static ConvertMoonPhase(moonPhase) {
        switch (moonPhase) {
            case "新月":
                return "NEW";
            case "蛾眉月":
                return "WAXING_CRESCENT";
            case "上弦月":
                return "FIRST_QUARTER";
            case "盈凸月":
                return "WAXING_GIBBOUS";
            case "满月":
                return "FULL";
            case "亏凸月":
                return "WANING_GIBBOUS";
            case "下弦月":
                return "THIRD_QUARTER";
            case "残月":
                return "WANING_CRESCENT";
            default:
                Console.debug(`moonPhase: ${moonPhase}`);
                return null;
        }
    }
}

class ForecastNextHour {
    Name = "ForecastNextHour";
    Version = "v1.6.5";
    Author = "iRingo";

    // iOS 27 hides NextHour data once its metadata is more than 15 minutes old.
    static ExpirationInterval = 10 * 60;

    static #Configs = {
        Pollutants: {
            co: "CO",
            no: "NO",
            no2: "NO2",
            so2: "SO2",
            o3: "OZONE",
            nox: "NOX",
            pm25: "PM2_5",
            pm10: "PM10",
            other: "NOT_AVAILABLE",
        },
        WeatherCondition: {
            晴朗: "CLEAR",
            雨夹雪: "SLEET",
            小雨: "DRIZZLE",
            下雨: "RAIN",
            中雨: "RAIN",
            大雨: "HEAVY_RAIN",
            小雪: "FLURRIES",
            下雪: "SNOW",
            中雪: "SNOW",
            大雪: "HEAVY_SNOW",
            冰雹: "HAIL",
            降水: "RAIN",
            阵雨: "RAIN",
            雷阵雨: "RAIN",
        },
        PrecipitationType: {
            晴朗: "CLEAR",
            雨夹雪: "SLEET",
            rain: "RAIN",
            雨: "RAIN",
            降水: "RAIN",
            precipitation: "RAIN",
            阵雨: "RAIN",
            雷阵雨: "RAIN",
            snow: "SNOW",
            雪: "SNOW",
            冰雹: "HAIL",
        },
        Precipitation: {
            Level: {
                INVALID: -1,
                NO: 0,
                LIGHT: 1,
                MODERATE: 2,
                HEAVY: 3,
                EXTREME: 4,
            },
            Range: {
                /**
                 * [降水强度 | 彩云天气 API]{@link https://docs.caiyunapp.com/weather-api/v2/v2.6/tables/precip.html}
                 */
                radar: {
                    NO: [0, 0.031],
                    LIGHT: [0.031, 0.25],
                    MODERATE: [0.25, 0.35],
                    HEAVY: [0.35, 0.48],
                    EXTREME: [0.48, Number.MAX_VALUE],
                },
                mmph: {
                    NO: [0, 0.08],
                    LIGHT: [0.08, 3.44],
                    MODERATE: [3.44, 11.33],
                    HEAVY: [11.33, 51.3],
                    EXTREME: [51.3, Number.MAX_VALUE],
                },
                precipitation: {
                    NO: [0, 0.01],
                    LIGHT: [0.01, 0.6],
                    MODERATE: [0.6, 1.65],
                    HEAVY: [1.65, 8.0],
                    EXTREME: [8.0, 205.0],
                },
            },
        },
    };

    static WeatherCondition(sentence = "") {
        Console.info("☑️ WeatherCondition", `sentence: ${sentence}`);
        // 完整短语排在通用词前，首次命中即可，避免“雨夹雪”又被“雪”覆盖。
        const normalizedSentence = String(sentence || "").toLowerCase();
        const weatherCondition = Object.entries(ForecastNextHour.#Configs.WeatherCondition).find(([key]) => normalizedSentence.includes(key.toLowerCase()))?.[1] ?? "CLEAR";
        Console.info(`✅ WeatherCondition: ${weatherCondition}`);
        return weatherCondition;
    }

    // 根据描述文本猜测降水类型
    static PrecipitationType(sentence = "") {
        Console.info("☑️ PrecipitationType", `sentence: ${sentence}`);
        const normalizedSentence = String(sentence || "").toLowerCase();
        const precipitationType = Object.entries(ForecastNextHour.#Configs.PrecipitationType).find(([key]) => normalizedSentence.includes(key.toLowerCase()))?.[1] ?? "CLEAR";
        Console.info(`✅ PrecipitationType: ${precipitationType}`);
        return precipitationType;
    }

    static Minute(minutes = [], description = "", units = "mmph") {
        Console.info("☑️ Minute");
        const detectedPrecipitationType = ForecastNextHour.PrecipitationType(description);
        // CLEAR 只代表未匹配到降水描述；若实际有降水强度，回退为 RAIN，避免生成 POSSIBLE_CLEAR。
        const precipitationType = detectedPrecipitationType === "CLEAR" ? "RAIN" : detectedPrecipitationType;
        // refer: https://docs.caiyunapp.com/weather-api/v2/v2.6/tables/precip.html

        minutes = minutes.map((minute, i) => {
            // 根据precipitationIntensity来猜测生成perceivedPrecipitationIntensity
            minute.precipitationIntensity = Math.trunc(minute.precipitationIntensity * 1000000) / 1000000;
            minute.perceivedPrecipitationIntensity = ForecastNextHour.#ConvertPrecipitationIntensity(minute.precipitationIntensity, units);
            // 然后根据perceivedPrecipitationIntensity和precipitationChance来猜测生成condition和summaryCondition
            if (minute.perceivedPrecipitationIntensity > 2) {
                // 大雨，强烈感知
                switch (precipitationType) {
                    case "RAIN":
                        minute.condition = "HEAVY_RAIN";
                        break;
                    case "SNOW":
                        minute.condition = "HEAVY_SNOW";
                        break;
                    default:
                        minute.condition = precipitationType;
                        break;
                }

                minute.summaryCondition = precipitationType;
                minute.clear = false;
            } else if (minute.perceivedPrecipitationIntensity > 1) {
                // 中雨，明显感知
                switch (precipitationType) {
                    case "RAIN":
                        minute.condition = "RAIN";
                        break;
                    case "SNOW":
                        minute.condition = "SNOW";
                        break;
                    default:
                        minute.condition = precipitationType;
                        break;
                }
                minute.summaryCondition = precipitationType;
                minute.clear = false;
            } else if (minute.perceivedPrecipitationIntensity > 0.1) {
                // ❓ perceivedPrecipitationIntensity 小于 0.1, 苹果天气显示为无降水
                // 小雨，可以感知到
                switch (precipitationType) {
                    case "RAIN":
                        minute.condition = "DRIZZLE";
                        break;
                    case "SNOW":
                        minute.condition = "FLURRIES";
                        break;
                    default:
                        minute.condition = precipitationType;
                        break;
                }
                minute.summaryCondition = precipitationType;
                minute.clear = false;
            } else if (minute.perceivedPrecipitationIntensity > 0) {
                // 可能降水
                switch (precipitationType) {
                    case "RAIN":
                        minute.condition = "POSSIBLE_DRIZZLE";
                        break;
                    case "SNOW":
                        minute.condition = "POSSIBLE_FLURRIES";
                        break;
                    default:
                        minute.condition = `POSSIBLE_${precipitationType}`;
                        break;
                }
                minute.summaryCondition = precipitationType;
                minute.clear = false;
            } else {
                minute.condition = "CLEAR";
                minute.summaryCondition = "CLEAR";
                minute.clear = true;
            }
            //Console.debug(`minutes[${i}]`, JSON.stringify(minute, null, 2));
            return minute;
        });

        Console.info("✅ Minute");
        return minutes;
    }

    /**
     * 按协议版本生成降水类型，末段统一省略结束时间。
     * Use version-specific precipitation types and omit the final segment's end time.
     * @param {Array} minutes - 分钟数组 / Minutes array.
     * @param {"v2"|"v3"} version - 目标协议版本 / Target protocol version.
     * @param {"flatbuffer"|"json"} format - 响应格式 / Response format.
     * @returns {Array} 摘要数组 / Summary array.
     */
    static Summary(minutes, version, format) {
        Console.info("☑️ Summary");
        const Summaries = [];
        const Summary = {
            condition: "CLEAR",
            startTime: 0,
            precipitationChance: 0,
            precipitationIntensity: 0,
            //beginCondition: "",
            //endCondition: "",
            maxCondition: "",
            clear: true,
        };
        const Length = Math.min(71, minutes.length);
        for (let i = 0; i < Length; i++) {
            const minute = minutes[i];
            const previousMinute = minutes[i - 1];
            switch (i) {
                case 0: // 第一个
                    Summary.startTime = minute.startTime;
                    Summary.condition = Weather.ConditionValue(minute.summaryCondition, version, format);
                    Summary.precipitationChance = minute.precipitationChance;
                    Summary.precipitationIntensity = minute.precipitationIntensity;
                    //Summary.beginCondition = minute.condition;
                    //Summary.endCondition = "";
                    Summary.maxCondition = minute.condition;
                    Summary.clear = minute.clear;
                    break;
                case Length - 1: // 最后一个
                    Summary.endTime = undefined;
                    //Summary.endCondition = minute.condition;
                    Summary.clear = minute.clear;
                    Console.debug(`Summaries[${i}]`, JSON.stringify({ ...minute, ...Summary }, null, 2));
                    Summaries.push({ ...Summary });
                    break;
                default: // 中间
                    if (minute.summaryCondition !== previousMinute.summaryCondition) {
                        // 结束当前summary
                        Summary.endTime = minute.startTime;
                        //Summary.endCondition = previousMinute.condition;
                        Console.debug(`Summaries[${i}]`, JSON.stringify({ ...previousMinute, ...Summary }, null, 2));
                        Summaries.push({ ...Summary });

                        // 开始新的summary
                        Summary.startTime = minute.startTime;
                        Summary.condition = Weather.ConditionValue(minute.summaryCondition, version, format);
                        Summary.precipitationChance = minute.precipitationChance;
                        Summary.precipitationIntensity = minute.precipitationIntensity;
                        //Summary.beginCondition = minute.condition;
                        //Summary.endCondition = ""; // 重置
                        Summary.maxCondition = minute.condition; // 重置
                        Summary.clear = minute.clear;
                    } else {
                        // 条件相同，更新最大值
                        Summary.precipitationChance = Math.max(Summary.precipitationChance, minute.precipitationChance);
                        Summary.precipitationIntensity = Math.max(Summary.precipitationIntensity, minute.precipitationIntensity);
                        if (Summary.precipitationIntensity === minute.precipitationIntensity) Summary.maxCondition = minute.condition;
                    }
                    break;
            }
        }
        Console.debug(`Summaries: ${JSON.stringify(Summaries, null, 2)}`);
        Console.info("✅ Summary");
        return Summaries;
    }

    static Condition(summaries, version) {
        Console.info("☑️ Condition");
        const Conditions = [];
        // 先通过 summaries 定基调
        switch (summaries.map(summary => summary.clear).join("|")) {
            case "true": {
                // 全程 CLEAR, 无降水, 是 CLEAR
                const CLEAR = summaries[0]; // CLEAR 时期
                // CLEAR 期间显示为 CLEAR
                Conditions.push({
                    beginCondition: CLEAR.maxCondition,
                    endCondition: CLEAR.maxCondition,
                    forecastToken: "CLEAR",
                    parameters: [],
                    startTime: CLEAR.startTime,
                    endTime: undefined, // CLEAR 期间
                });
                break;
            }
            case "false": {
                // 全程 RAIN, 有降水, 是 CONSTANT
                const CONSTANT = summaries[0]; // CONSTANT 时期
                // CONSTANT 期间显示为 CONSTANT
                Conditions.push({
                    beginCondition: CONSTANT.maxCondition,
                    endCondition: CONSTANT.maxCondition,
                    forecastToken: "CONSTANT",
                    parameters: [],
                    startTime: CONSTANT.startTime, // CONSTANT 期间
                    endTime: undefined, // CONSTANT 期间
                });
                break;
            }
            case "true|false": {
                // 先 CLEAR 后降水, 是 START
                const CLEAR = summaries[0]; // START 时期
                const START = summaries[1]; // CONSTANT 时期
                // CLEAR 期间显示为 START
                Conditions.push({
                    beginCondition: START.maxCondition,
                    endCondition: START.maxCondition,
                    forecastToken: "START",
                    parameters: [{ date: START.startTime, type: "FIRST_AT" }], // 降水开始时
                    startTime: CLEAR.startTime, // CLEAR 期间
                    endTime: CLEAR.endTime, // CLEAR 期间
                });
                // START 期间显示为 CONSTANT
                Conditions.push({
                    beginCondition: START.maxCondition,
                    endCondition: START.maxCondition,
                    forecastToken: "CONSTANT",
                    parameters: [],
                    startTime: START.startTime, // START 期间
                    endTime: undefined, // START 期间
                });
                break;
            }
            case "false|true": {
                // 先降水后 CLEAR, 是 STOP
                const STOP = summaries[0]; // STOP 时期
                const CLEAR = summaries[1]; // CLEAR 时期
                // STOP 期间显示为 STOP
                Conditions.push({
                    beginCondition: STOP.maxCondition,
                    endCondition: STOP.maxCondition,
                    forecastToken: "STOP",
                    parameters: [{ date: STOP.endTime, type: "FIRST_AT" }], // 降水结束时
                    startTime: STOP.startTime, // STOP 期间
                    endTime: STOP.endTime, // STOP 期间
                });
                // CLEAR 期间显示为 CLEAR
                Conditions.push({
                    beginCondition: CLEAR.maxCondition,
                    endCondition: CLEAR.maxCondition,
                    forecastToken: "CLEAR",
                    parameters: [],
                    startTime: CLEAR.startTime, // CLEAR 期间
                    endTime: undefined, // CLEAR 期间
                });
                break;
            }
            case "false|true|false": {
                // 先降水后 CLEAR, 再降水, 是 STOP_START
                const STOP = summaries[0]; // STOP 时期
                const CLEAR = summaries[1]; // START 时期
                const START = summaries[2]; // START 时期
                // STOP 期间显示为 STOP_START
                Conditions.push({
                    beginCondition: STOP.maxCondition, // 第一次降水降水开始时
                    endCondition: START.maxCondition, // 第一次降水降水结束时
                    forecastToken: "STOP_START",
                    parameters: [
                        { date: STOP.endTime, type: "FIRST_AT" }, // 第一次降水结束时
                        { date: START.startTime, type: "SECOND_AT" }, // 第二次降水开始时
                    ],
                    startTime: STOP.startTime, // STOP 期间
                    endTime: STOP.endTime, // STOP 期间
                });
                // CLEAR 期间显示为 START
                Conditions.push({
                    beginCondition: START.maxCondition,
                    endCondition: START.maxCondition,
                    forecastToken: "START",
                    parameters: [{ date: START.startTime, type: "FIRST_AT" }],
                    startTime: CLEAR.startTime, // CLEAR 期间
                    endTime: CLEAR.endTime, // CLEAR 期间
                });
                // START 期间显示为 CONSTANT
                Conditions.push({
                    beginCondition: START.maxCondition,
                    endCondition: START.maxCondition,
                    forecastToken: "CONSTANT",
                    parameters: [],
                    startTime: START.startTime, // START 期间
                    endTime: undefined, // START 期间
                });
                break;
            }
            case "true|false|true": {
                // 先 CLEAR 后降水, 再 CLEAR, 是 START_STOP
                const CLEAR1 = summaries[0]; // START_STOP 时期
                const STOP = summaries[1]; // STOP 时期
                const CLEAR2 = summaries[2]; // CLEAR 时期
                // CLEAR1 期间显示为 START_STOP
                Conditions.push({
                    beginCondition: STOP.maxCondition, // STOP 的开始天气
                    endCondition: STOP.maxCondition, // STOP 的结束天气
                    forecastToken: "START_STOP",
                    parameters: [
                        { date: STOP.startTime, type: "FIRST_AT" },
                        { date: STOP.endTime, type: "SECOND_AT" },
                    ],
                    startTime: CLEAR1.startTime, // CLEAR1 期间
                    endTime: CLEAR1.endTime, // CLEAR1 期间
                });
                // STOP 期间显示为 STOP
                Conditions.push({
                    beginCondition: STOP.maxCondition, // STOP 的开始天气
                    endCondition: STOP.maxCondition, // STOP 的结束天气
                    forecastToken: "STOP",
                    parameters: [{ date: STOP.endTime, type: "FIRST_AT" }],
                    startTime: STOP.startTime, // STOP 期间
                    endTime: STOP.endTime, // STOP 期间
                });
                // CLEAR2 期间显示为 CLEAR
                Conditions.push({
                    beginCondition: CLEAR2.maxCondition, // CLEAR2 时期
                    endCondition: CLEAR2.maxCondition, // CLEAR2 时期
                    forecastToken: "CLEAR",
                    parameters: [],
                    startTime: CLEAR2.startTime, // CLEAR2 期间
                    endTime: undefined, // CLEAR2 期间
                });
                break;
            }
            case "false|true|false|true": {
                // 先降水后 CLEAR, 再降水再 CLEAR, 是 STOP_START + START_STOP
                const STOP1 = summaries[0]; // STOP 时期 1
                const CLEAR1 = summaries[1]; // CLEAR 时期 1
                const STOP2 = summaries[2]; // STOP 时期 2
                const CLEAR2 = summaries[3]; // CLEAR 时期 2
                // STOP1 期间显示为 STOP_START
                Conditions.push({
                    beginCondition: STOP1.maxCondition, // STOP1 的开始天气
                    endCondition: STOP2.maxCondition, // STOP2 的开始天气
                    forecastToken: "STOP_START",
                    parameters: [
                        { date: STOP1.endTime, type: "FIRST_AT" }, // STOP1 结束
                        { date: STOP2.startTime, type: "SECOND_AT" }, // STOP2 开始
                    ],
                    startTime: STOP1.startTime, // STOP1 期间
                    endTime: STOP1.endTime, // STOP1 期间
                });
                // CLEAR1 期间显示为 START_STOP
                Conditions.push({
                    beginCondition: STOP2.maxCondition, // STOP 时期 2
                    endCondition: STOP2.maxCondition, // STOP 时期 2
                    forecastToken: "START_STOP",
                    parameters: [
                        { date: STOP2.startTime, type: "FIRST_AT" }, // STOP2 开始
                        { date: STOP2.endTime, type: "SECOND_AT" }, // STOP2 结束
                    ],
                    startTime: CLEAR1.startTime, // CLEAR1 期间
                    endTime: CLEAR1.endTime, // CLEAR1 期间
                });
                // STOP2 期间显示为 STOP
                Conditions.push({
                    beginCondition: STOP2.maxCondition, // STOP 时期
                    endCondition: STOP2.maxCondition, // STOP 时期
                    forecastToken: "STOP",
                    parameters: [{ date: STOP2.endTime, type: "FIRST_AT" }],
                    startTime: STOP2.startTime, // STOP2 期间
                    endTime: STOP2.endTime, // STOP2 期间
                });
                // CLEAR2 期间显示为 CLEAR
                Conditions.push({
                    beginCondition: CLEAR2.maxCondition, // CLEAR 时期
                    endCondition: CLEAR2.maxCondition, // CLEAR 时期
                    forecastToken: "CLEAR",
                    parameters: [],
                    startTime: CLEAR2.startTime, // CLEAR2 期间
                    endTime: undefined, // CLEAR2 期间
                });
                break;
            }
            case "true|false|true|false": {
                // 先 CLEAR 后降水, 再 CLEAR 再降水, 是 START_STOP + STOP_START
                const CLEAR1 = summaries[0]; // CLEAR1 时期
                const START1 = summaries[1]; // START1 时期
                const CLEAR2 = summaries[2]; // CLEAR2 时期
                const START2 = summaries[3]; // START2 时期
                // CLEAR1 期间显示为 START_STOP
                Conditions.push({
                    beginCondition: START1.maxCondition, // START1 的开始天气
                    endCondition: START1.maxCondition, // START1 的结束天气
                    forecastToken: "START_STOP",
                    parameters: [
                        { date: START1.startTime, type: "FIRST_AT" }, // CLEAR1 结束
                        { date: START1.endTime, type: "SECOND_AT" }, // CLEAR2 开始
                    ],
                    startTime: CLEAR1.startTime, // CLEAR1 期间
                    endTime: CLEAR1.endTime, // CLEAR1 期间
                });
                // START1 期间显示为 STOP_START
                Conditions.push({
                    beginCondition: START1.maxCondition, // START1 的结束天气
                    endCondition: START2.maxCondition, // START2 的开始天气
                    forecastToken: "STOP_START",
                    parameters: [
                        { date: START1.endTime, type: "FIRST_AT" }, // START1 结束
                        { date: START2.startTime, type: "SECOND_AT" }, // START2 开始
                    ],
                    startTime: START1.startTime, // START1 期间
                    endTime: START1.endTime, // START1 期间
                });
                // CLEAR2 期间显示为 START
                Conditions.push({
                    beginCondition: START2.maxCondition, // START2.beginCondition, // START2 的开始天气
                    endCondition: START2.maxCondition, // START2 的开始天气
                    forecastToken: "START",
                    parameters: [{ date: START2.startTime, type: "FIRST_AT" }],
                    startTime: CLEAR2.startTime, // CLEAR2 期间
                    endTime: CLEAR2.endTime, // CLEAR2 期间
                });
                // START2 期间显示为 CONSTANT
                Conditions.push({
                    beginCondition: START2.maxCondition, // START2 时期
                    endCondition: START2.maxCondition, // START2 时期
                    forecastToken: "CONSTANT",
                    parameters: [],
                    startTime: START2.startTime, // START2 期间
                    endTime: undefined, // START2 期间
                });
                break;
            }
        }
        // 按目标协议校验枚举，JSON 与 FlatBuffer 共用版本定义。
        let conditionType;
        switch (version) {
            case "v3":
                conditionType = ke.ConditionType;
                break;
            case "v2":
                conditionType = Ee.ConditionType;
                break;
            default:
                throw new RangeError(`Unsupported WeatherKit version: ${version}`);
        }
        const safeConditions = Conditions.filter(condition => {
            const supported = [condition.beginCondition, condition.endCondition].every(value => typeof conditionType[value] === "number");
            if (!supported) Console.warn("Condition", `Unsupported ConditionType: ${condition.beginCondition}/${condition.endCondition}`);
            return supported;
        });
        Console.debug(`Conditions: ${JSON.stringify(safeConditions, null, 2)}`);
        Console.info("✅ Condition");
        return safeConditions;
    }

    static #ConvertPrecipitationIntensity(precipitationIntensity, units = "mmph") {
        //Console.info("☑️ ConvertPrecipitationIntensity");
        //Console.debug(`precipitationIntensity: ${precipitationIntensity}`, `units: ${units}`);
        const Range = ForecastNextHour.#Configs.Precipitation.Range[units];
        let perceivedPrecipitationIntensity = 0;

        if (precipitationIntensity === 0) {
            // 无降水
            perceivedPrecipitationIntensity = 0;
        } else if (precipitationIntensity > Range.NO[0] && precipitationIntensity <= Range.NO[1]) {
            // 轻微降水，可能感知不到
            perceivedPrecipitationIntensity = 0; // 轻微降水通常感知不到
        } else if (precipitationIntensity > Range.LIGHT[0] && precipitationIntensity <= Range.LIGHT[1]) {
            // 小雨，可以感知到
            // 根据强度计算感知强度，在0-1之间
            perceivedPrecipitationIntensity = Math.min(1, (precipitationIntensity - Range.LIGHT[0]) / (Range.LIGHT[1] - Range.LIGHT[0]));
        } else if (precipitationIntensity > Range.MODERATE[0] && precipitationIntensity <= Range.MODERATE[1]) {
            // 中雨，明显感知
            // 根据强度计算感知强度，在1-2之间
            perceivedPrecipitationIntensity = 1 + Math.min(1, (precipitationIntensity - Range.MODERATE[0]) / (Range.MODERATE[1] - Range.MODERATE[0]));
        } else if (precipitationIntensity > Range.HEAVY[0]) {
            // 大雨，强烈感知
            // 根据强度计算感知强度，在2-3之间
            perceivedPrecipitationIntensity = 2 + Math.min(1, (precipitationIntensity - Range.HEAVY[0]) / (Range.HEAVY[1] - Range.HEAVY[0]));
        }

        // 使用Math.trunc保留一位小数（性能最快，截断不四舍五入）
        perceivedPrecipitationIntensity = Math.trunc(perceivedPrecipitationIntensity * 1000) / 1000;

        //Console.debug(`perceivedPrecipitationIntensity: ${perceivedPrecipitationIntensity}`);
        //Console.info(`✅ ConvertPrecipitationIntensity`);
        return perceivedPrecipitationIntensity;
    }
}

class ColorfulClouds {
    constructor(parameters, token) {
        this.Name = "ColorfulClouds";
        this.Version = "4.3.0";
        Console.log(`🟧 ${this.Name} v${this.Version}`);
        this.endpoint = `https://api.caiyunapp.com/v2.6/${token}/${parameters.longitude},${parameters.latitude}`;
        this.headers = { Referer: "https://caiyunapp.com/" };
        this.token = token;
        this.version = parameters.version;
        this.format = parameters.format;
        this.language =
            this.#Config.Language[
                String(parameters.language ?? "")
                    .trim()
                    .toLowerCase()
            ] ?? this.#Config.Language[""];
        this.latitude = parameters.latitude;
        this.longitude = parameters.longitude;
        this.country = parameters.country;
        this.weatherKitLanguage = String(parameters.weatherKitLanguage ?? parameters.language ?? "").trim() || "zh-CN";
    }

    #cache = {
        alert: {},
        realtime: {},
    };

    #Config = {
        Language: {
            "": "zh_CN",
            ja: "ja",
            "ja-jp": "ja",
            en: "en_US",
            "en-gb": "en_GB",
            "en-au": "en_US",
            "en-ca": "en_US",
            "en-us": "en_US",
            zh: "zh_CN",
            "zh-cn": "zh_CN",
            "zh-hans": "zh_CN",
            "zh-hans-cn": "zh_CN",
            "zh-sg": "zh_CN",
            "zh-hant": "zh_TW",
            "zh-hant-hk": "zh_TW",
            "zh-hant-mo": "zh_TW",
            "zh-hant-tw": "zh_TW",
            "zh-hk": "zh_TW",
            "zh-mo": "zh_TW",
            "zh-tw": "zh_TW",
        },
        Pollutants: {
            co: "CO",
            no: "NO",
            no2: "NO2",
            so2: "SO2",
            o3: "OZONE",
            nox: "NOX",
            pm25: "PM2_5",
            pm10: "PM10",
            other: "NOT_AVAILABLE",
        },
        WeatherAlert: {
            Events: {
                "01": "台风",
                "02": "暴雨",
                "03": "暴雪",
                "04": "寒潮",
                "05": "大风",
                "06": "沙尘暴",
                "07": "高温",
                "08": "干旱",
                "09": "雷电",
                10: "冰雹",
                11: "霜冻",
                12: "大雾",
                13: "霾",
                14: "道路结冰",
                15: "森林火险",
                16: "雷雨大风",
                17: "春季沙尘天气趋势预警",
                18: "沙尘",
            },
            Severities: {
                "00": "unknown",
                "01": "minor",
                "02": "moderate",
                "03": "severe",
                "04": "extreme",
                1: "extreme",
                2: "severe",
                3: "moderate",
                4: "minor",
                5: "unknown",
            },
            Sources: {
                1: "US National Weather Service",
                2: "Environment and Climate Change Canada",
            },
            Certainties: {
                1: "observed",
                2: "likely",
                3: "possible",
                4: "unlikely",
                5: "unknown",
            },
            Urgencies: {
                1: "immediate",
                2: "expected",
                3: "future",
                4: "past",
                5: "unknown",
            },
            Categories: {
                1: "Geo",
                2: "Met",
                3: "Safety",
                4: "Security",
                5: "Rescue",
                6: "Fire",
                7: "Health",
                8: "Env",
                9: "Transport",
                10: "Infra",
                11: "CBRNE",
                12: "Other",
            },
        },
        Availability: {
            Minutely: [
                "CN",
                "HK",
                "MO",
                "TW",
                "IT",
                "LT",
                "MT",
                "FR",
                "SK",
                "NO",
                "BY",
                "IS",
                "CZ",
                "SI",
                "DE",
                "ES",
                "UA",
                "DK",
                "PL",
                "FI",
                "SE",
                "HR",
                "RU",
                "RO",
                "PT",
                "EE",
                "RS",
                "AT",
                "GR",
                "HU",
                "FJ",
                "GU",
                "MH",
                "NC",
                "TR",
                "BH",
                "SA",
                "ID",
                "IR",
                "SG",
                "OM",
                "PH",
                "IN",
                "KH",
                "CY",
                "MY",
                "VN",
                "KW",
                "TH",
                "KR",
                "KP",
                "CA",
                "BS",
                "KY",
                "MX",
                "PA",
                "MQ",
                "CU",
                "BM",
                "PR",
                "CW",
                "GP",
                "NI",
                "BR",
                "GF",
                "CO",
                "GY",
                "PY",
                "AR",
            ],
            AirQuality: ["CN", "HK", "MO"],
        },
    };

    async #RealTime() {
        Console.info("☑️ RealTime");

        if (this.#cache.realtime?.result?.realtime?.status === "ok") {
            Console.info("✅ RealTime", "Using cache");
            return this.#cache.realtime;
        }

        const request = {
            url: `${this.endpoint}/realtime?lang=${this.language}&alert=true`,
            headers: this.headers,
        };
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "ok": {
                    switch (body?.result?.realtime?.status) {
                        case "ok": {
                            this.#cache.realtime = body;
                            break;
                        }
                        case "error":
                        case undefined:
                            throw Error(JSON.stringify({ status: body?.result?.realtime?.status, reason: body?.result?.realtime }));
                    }
                    switch (body?.result?.alert?.status) {
                        case "ok":
                            this.#cache.alert = body.result.alert;
                            break;
                        case "error":
                        case undefined:
                            break;
                    }
                    Console.info("✅ RealTime");
                    return body;
                }
                case "error":
                case "failed":
                case undefined:
                    throw Error(JSON.stringify(body ?? {}));
            }
        } catch (error) {
            Console.error(`RealTime: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ RealTime");
        }
        return {};
    }

    async Minutely() {
        Console.info("☑️ Minutely");
        // 判断可用性：当前数据源不支持这个国家/地区
        if (!this.#Config.Availability.Minutely.includes(this.country)) {
            Console.warn("Minutely", `Unsupported country: ${this.country}`);
            return;
        }

        const request = {
            url: `${this.endpoint}/minutely?unit=metric:v2&lang=${this.language}`,
            headers: this.headers,
        };
        let forecastNextHour;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "ok":
                    switch (body?.result?.minutely?.status) {
                        case "ok": {
                            const timeStamp = (Date.now() / 1000) | 0;
                            const metadata = {
                                attributionUrl: "https://www.caiyunapp.com/h5",
                                expireTime: timeStamp + ForecastNextHour.ExpirationInterval,
                                language: "zh-CN", // `${this.language}-${this.country}`, // body?.lang,
                                latitude: body?.location?.[0],
                                longitude: body?.location?.[1],
                                providerLogo: providerNameToLogo("彩云天气", this.version),
                                providerName: "彩云天气",
                                readTime: timeStamp,
                                reportedTime: body?.server_time,
                                temporarilyUnavailable: false,
                                sourceType: "MODELED",
                            };
                            if (Array.isArray(body?.result?.minutely?.probability)) {
                                const probabilities = body.result.minutely.probability;
                                const isDecimal = probabilities.every(value => typeof value === "number" && Number.isFinite(value) && value <= 1);
                                body.result.minutely.probability = probabilities.map(value => {
                                    const numeric = typeof value === "number" && Number.isFinite(value) ? value : 0;
                                    return Math.min(100, Math.max(0, Math.round(isDecimal ? numeric * 100 : numeric)));
                                });
                            }
                            let minuteStemp = new Date(body?.server_time * 1000).setSeconds(0, 0);
                            minuteStemp = minuteStemp.valueOf() / 1000 - 60;
                            forecastNextHour = {
                                metadata: metadata,
                                condition: [],
                                forecastEnd: 0,
                                forecastStart: minuteStemp,
                                minutes: body?.result?.minutely?.precipitation_2h?.map((precipitationIntensity, index) => {
                                    const minute = {
                                        perceivedPrecipitationIntensity: 0,
                                        precipitationChance: 0,
                                        precipitationIntensity: precipitationIntensity,
                                        startTime: minuteStemp + 60 * index,
                                    };
                                    if (index < 30) minute.precipitationChance = body?.result?.minutely?.probability?.[0];
                                    else if (index < 60) minute.precipitationChance = body?.result?.minutely?.probability?.[1];
                                    else if (index < 90) minute.precipitationChance = body?.result?.minutely?.probability?.[2];
                                    else minute.precipitationChance = body?.result?.minutely?.probability?.[3];
                                    return minute;
                                }),
                                summary: [],
                            };
                            forecastNextHour.minutes.length = Math.min(85, forecastNextHour.minutes.length);
                            forecastNextHour.forecastEnd = minuteStemp + 60 * forecastNextHour.minutes.length;
                            forecastNextHour.minutes = ForecastNextHour.Minute(forecastNextHour.minutes, body?.result?.minutely?.description, "mmph");
                            forecastNextHour.summary = ForecastNextHour.Summary(forecastNextHour.minutes, this.version, this.format);
                            forecastNextHour.condition = ForecastNextHour.Condition(forecastNextHour.summary, this.version);
                            break;
                        }
                        case "error":
                        case "failed":
                        case undefined:
                            throw Error(JSON.stringify({ status: body?.result?.minutely?.status, reason: body?.result?.minutely }));
                    }
                    break;
                case "error":
                case "failed":
                case undefined:
                    throw Error(JSON.stringify(body ?? {}));
            }
        } catch (error) {
            Console.error(`Minutely: ${error}`);
        } finally {
            //Console.debug(`forecastNextHour: ${JSON.stringify(forecastNextHour, null, 2)}`);
            Console.info("✅ Minutely");
        }
        return forecastNextHour;
    }

    /**
     * 从彩云实况缓存读取 v2.6 预警，并标准化为 WeatherAlerts.mergeAlerts 可消费的来源结构。
     * Read Caiyun v2.6 alerts from the realtime cache and normalize them for WeatherAlerts.mergeAlerts.
     * @link https://docs.caiyunapp.com/weather-api/v2/v2.6/5-alert.html
     * @returns {Promise<{metadata: object, detailsUrl: string, alerts: Array<object>, areaName: string, source: string}>} WeatherKit 顶级预警对象 / Top-level WeatherKit alert object.
     */
    async WeatherAlert() {
        Console.info("☑️ WeatherAlert");
        const failedWeatherAlerts = {
            metadata: {
                attributionUrl: "https://www.caiyunapp.com/h5",
            },
            detailsUrl: `https://weatherkit.apple.com/alertDetails/index.html?ids=${this.latitude},${this.longitude}&lang=${encodeURIComponent(this.weatherKitLanguage)}&party=ColorfulClouds`,
            alerts: [],
            areaName: "",
            source: "彩云天气",
        };
        let weatherAlerts = failedWeatherAlerts;
        try {
            await this.#RealTime();
            if (!Array.isArray(this.#cache.alert?.content)) throw Error(JSON.stringify(this.#cache.alert));
            weatherAlerts = { ...failedWeatherAlerts, ...this.#CreateWeatherAlerts(this.#cache.alert) };
        } catch (error) {
            Console.error(`WeatherAlert: ${error}`);
        } finally {
            Console.info("✅ WeatherAlert");
        }
        return weatherAlerts;
    }

    /**
     * 拉取彩云 v3 CAP 预警，并标准化为 WeatherAlerts.mergeAlerts 可消费的来源结构。
     * Fetch Caiyun v3 CAP alerts and normalize them for WeatherAlerts.mergeAlerts.
     * @returns {Promise<{metadata: object, detailsUrl: string, alerts: Array<object>, areaName: string, source: string}>} WeatherKit 顶级预警对象 / Top-level WeatherKit alert object.
     */
    async WeatherAlertV3CAP() {
        Console.info("☑️ WeatherAlertV3CAP");
        const failedWeatherAlerts = {
            metadata: {
                attributionUrl: "https://www.caiyunapp.com/h5",
            },
            detailsUrl: `https://weatherkit.apple.com/alertDetails/index.html?ids=${this.latitude},${this.longitude}&lang=${encodeURIComponent(this.weatherKitLanguage)}&party=ColorfulClouds`,
            alerts: [],
            areaName: "",
            source: "彩云天气",
        };
        const url = new URL("https://singer.caiyunhub.com/v3/cap_alert/location");
        url.searchParams.set("token", this.token);
        url.searchParams.set("longitude", this.longitude);
        url.searchParams.set("latitude", this.latitude);
        url.searchParams.set("language", this.language);
        const request = {
            url: url.toString(),
            headers: this.headers,
        };
        let weatherAlerts = failedWeatherAlerts;
        try {
            const response = await fetch(request);
            const body = JSON.parse(response?.body ?? "{}");
            if (response?.ok === false) {
                Console.warn("WeatherAlertV3CAP", `upstreamStatus: ${response.statusCode ?? response.status}`);
                return failedWeatherAlerts;
            }
            if (!Array.isArray(body?.alerts)) throw Error(JSON.stringify(body?.error ?? body?.reason ?? body?.code ?? body));
            weatherAlerts = { ...failedWeatherAlerts, ...this.#CreateWeatherAlertsV3CAP(body) };
        } catch (error) {
            Console.error(`WeatherAlertV3CAP: ${error}`);
        } finally {
            Console.info("✅ WeatherAlertV3CAP");
        }
        return weatherAlerts;
    }

    async #Hourly(hourlysteps = 273, begin = undefined) {
        Console.info("☑️ Hourly", `hourlysteps: ${hourlysteps}`, `begin: ${begin}`);
        const request = {
            url: `${this.endpoint}/hourly?hourlysteps=${hourlysteps}&lang=${this.language}`,
            headers: this.headers,
        };
        if (begin) request.url += `&begin=${begin}`;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "ok":
                    switch (body?.result?.hourly?.status) {
                        case "ok": {
                            Console.info("✅ Hourly");
                            return body;
                        }
                        case "error":
                        case undefined:
                            throw Error(JSON.stringify({ status: body?.result?.hourly?.status, reason: body?.result?.hourly }));
                    }
                    break;
                case "error":
                case "failed":
                case undefined:
                    throw Error(JSON.stringify(body ?? {}));
            }
        } catch (error) {
            Console.error(`Hourly: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(this.airQuality, null, 2)}`);
            Console.info("✅ Hourly");
        }
        return {};
    }

    async Daily(dailysteps = 10, begin = undefined) {
        Console.info("☑️ Daily");
        const request = {
            url: `${this.endpoint}/daily?dailysteps=${dailysteps}&lang=${this.language}`,
            headers: this.headers,
        };
        if (begin) request.url += `&begin=${begin}`;
        let forecastDaily;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "ok":
                    switch (body?.result?.daily?.status) {
                        case "ok": {
                            const timeStamp = (Date.now() / 1000) | 0;
                            const metadata = {
                                attributionUrl: "https://www.caiyunapp.com/h5",
                                expireTime: timeStamp + 60 * 60,
                                language: "zh-CN", // `${this.language}-${this.country}`,
                                latitude: body?.location?.[0],
                                longitude: body?.location?.[1],
                                providerLogo: providerNameToLogo("彩云天气", this.version),
                                providerName: "彩云天气",
                                readTime: timeStamp,
                                reportedTime: body?.server_time,
                                temporarilyUnavailable: false,
                                sourceType: "STATION",
                            };
                            forecastDaily = {
                                metadata: metadata,
                                days: [],
                            };
                            for (let i = 0; i < dailysteps; i++) {
                                const timeStamp = (new Date(body?.result?.daily?.skycon?.[i]?.date).getTime() / 1000) | 0;
                                forecastDaily.days.push({
                                    forecastStart: timeStamp,
                                    forecastEnd: timeStamp + 24 * 3600, // 24 hours
                                    ...Weather.ConvertWeatherCodeField(body?.result?.daily?.skycon?.[i]?.value, this.version, this.format),
                                    humidityMax: Math.round(body?.result?.daily?.humidity?.[i]?.max * 100),
                                    humidityMin: Math.round(body?.result?.daily?.humidity?.[i]?.min * 100),
                                    // maxUvIndex: Weather.ConvertDSWRF(body?.result?.daily?.dswrf?.[i]?.max), // ConvertDSWRF 转换不准确
                                    // moonPhase: "", // Not given
                                    // moonrise: body?.result?.daily?.astro?.[i].sunset.time, // Not given
                                    // moonset: body?.result?.daily?.astro?.[i].sunrise.time, // Not given
                                    // Caiyun `avg` is an average rate (mm/h), not WeatherKit's accumulated amount (mm).
                                    // Leave both amount fields absent so the merge keeps Apple's paired scalar/by-type totals.
                                    // precipitationAmountByType: [], // Not given
                                    precipitationChance: body?.result?.daily?.precipitation?.[i]?.probability,
                                    // precipitationType: "", // Not given
                                    // snowfallAmount: 0, // Not given
                                    // solarMidnight: 0, // Not given
                                    // solarNoon: 0, // Not given
                                    //sunrise: body?.result?.daily?.astro?.[i].sunrise.time, // 未转换
                                    // sunriseAstronomical: 0, // Not given
                                    // sunriseCivil: 0, // Not given
                                    // sunriseNautical: 0, // Not given
                                    //sunset: body?.result?.daily?.astro?.[i].sunset.time, // 未转换
                                    // sunsetAstronomical: 0, // Not given
                                    // sunsetCivil: 0, // Not given
                                    // sunsetNautical: 0, // Not given
                                    temperatureMax: body?.result?.daily?.temperature?.[i]?.max,
                                    // temperatureMaxTime: 0, // Not given
                                    temperatureMin: body?.result?.daily?.temperature?.[i]?.min,
                                    // temperatureMinTime: 0, // Not given
                                    visibilityMax: body?.result?.daily?.visibility?.[i]?.max * 1000,
                                    visibilityMin: body?.result?.daily?.visibility?.[i]?.min * 1000,
                                    // windGustSpeedMax: 0, // Not given
                                    windSpeedAvg: body?.result?.daily?.wind?.[i]?.avg?.speed,
                                    windSpeedMax: body?.result?.daily?.wind?.[i]?.max?.speed,
                                    daytimeForecast: {
                                        forecastStart: timeStamp + 8 * 3600, // 8 hours
                                        forecastEnd: timeStamp + 8 * 3600 + 12 * 3600, // 8 + 12 hours
                                        cloudCover: Math.round(body?.result?.daily?.cloudrate?.[i]?.avg * 100),
                                        // cloudCoverHighAltPct: 0, // Not given
                                        // cloudCoverLowAltPct: 0, // Not given
                                        // cloudCoverMidAltPct: 0, // Not given
                                        ...Weather.ConvertWeatherCodeField(body?.result?.daily?.skycon_08h_20h?.[i]?.value, this.version, this.format),
                                        // humidityMax: Math.round(body?.result?.daily?.humidity?.[i]?.max * 100), // Not given
                                        // humidityMin: Math.round(body?.result?.daily?.humidity?.[i]?.min * 100), // Not given
                                        // Caiyun `avg` is mm/h and cannot replace WeatherKit's accumulated precipitation total.
                                        // precipitationAmountByType: [], // Not given
                                        precipitationChance: body?.result?.daily?.precipitation_08h_20h?.[i]?.probability,
                                        // precipitationType: "", // Not given
                                        // snowfallAmount: 0, // Not given
                                        temperatureMax: body?.result?.daily?.temperature_08h_20h?.[i]?.max,
                                        temperatureMin: body?.result?.daily?.temperature_08h_20h?.[i]?.min,
                                        // visibilityMax: body?.result?.daily?.visibility?.[i]?.max * 1000, // Not given
                                        // visibilityMin: body?.result?.daily?.visibility?.[i]?.min * 1000, // Not given
                                        windDirection: Math.round(body?.result?.daily?.wind_08h_20h?.[i]?.avg?.direction),
                                        // windGustSpeedMax: 0, // Not given
                                        windSpeed: body?.result?.daily?.wind_08h_20h?.[i]?.avg?.speed,
                                        windSpeedMax: body?.result?.daily?.wind_08h_20h?.[i]?.max?.speed,
                                    },
                                    overnightForecast: {
                                        forecastStart: timeStamp + 20 * 3600, // 20 hours
                                        forecastEnd: timeStamp + 20 * 3600 + 12 * 3600, // 20 + 12 hours
                                        cloudCover: Math.round(body?.result?.daily?.cloudrate?.[i]?.avg * 100),
                                        // cloudCoverHighAltPct: 0, // Not given
                                        // cloudCoverLowAltPct: 0, // Not given
                                        // cloudCoverMidAltPct: 0, // Not given
                                        ...Weather.ConvertWeatherCodeField(body?.result?.daily?.skycon_20h_32h?.[i]?.value, this.version, this.format),
                                        // humidityMax: Math.round(body?.result?.daily?.humidity?.[i]?.max * 100), // Not given
                                        // humidityMin: Math.round(body?.result?.daily?.humidity?.[i]?.min * 100), // Not given
                                        // Caiyun `avg` is mm/h and cannot replace WeatherKit's accumulated precipitation total.
                                        // precipitationAmountByType: [], // Not given
                                        precipitationChance: body?.result?.daily?.precipitation_20h_32h?.[i]?.probability,
                                        // precipitationType: "", // Not given
                                        // snowfallAmount: 0, // Not given
                                        temperatureMax: body?.result?.daily?.temperature_20h_32h?.[i]?.max,
                                        temperatureMin: body?.result?.daily?.temperature_20h_32h?.[i]?.min,
                                        // visibilityMax: body?.result?.daily?.visibility?.[i]?.max * 1000, // Not given
                                        // visibilityMin: body?.result?.daily?.visibility?.[i]?.min * 1000, // Not given
                                        windDirection: Math.round(body?.result?.daily?.wind_20h_32h?.[i]?.avg?.direction),
                                        // windGustSpeedMax: 0, // Not given
                                        windSpeed: body?.result?.daily?.wind_20h_32h?.[i]?.avg?.speed,
                                        windSpeedMax: body?.result?.daily?.wind_20h_32h?.[i]?.max?.speed,
                                    },
                                });
                            }
                            break;
                        }
                        case "error":
                        case undefined:
                            throw Error(JSON.stringify({ status: body?.result?.daily?.status, reason: body?.result?.daily }));
                    }
                    break;
                case "error":
                case "failed":
                case undefined:
                    throw Error(JSON.stringify(body ?? {}));
            }
        } catch (error) {
            Console.error(`Daily: ${error}`);
        } finally {
            //Console.debug(`Daily: ${JSON.stringify(Daily, null, 2)}`);
            Console.info("✅ Daily");
        }
        return forecastDaily;
    }

    #Metadata(reportedTime, location = [this.latitude, this.longitude], temporarilyUnavailable = false) {
        const timeStamp = Math.trunc(Date.now() / 1000);
        const [latitude, longitude] = location;
        return {
            longitude,
            providerName: "彩云天气",
            reportedTime: reportedTime ?? timeStamp,
            latitude,
            expireTime: timeStamp + 60 * 60,
            attributionUrl: "https://www.caiyunapp.com/h5",
            providerLogo: providerNameToLogo("彩云天气", this.version),
            temporarilyUnavailable,
            readTime: timeStamp,
            sourceType: "MODELED",
        };
    }

    /**
     * 创建 WeatherKit 格式的污染物对象
     * @link https://docs.caiyunapp.com/weather-api/v2/v2.6/1-realtime.html
     * @param {Object} pollutantsObj - 污染物对象
     * @param {String} [scale] - AQI 标准（如 HJ6332012）
     * @returns {Object} 修复后的污染物对象
     */
    #CreatePollutants(pollutantsObj = {}, scale = "") {
        Console.info("☑️ CreatePollutants");
        const { mgm3, ugm3 } = AirQuality.Config.Units.WeatherKit;
        const pollutants = Object.entries(pollutantsObj)
            .map(([name, amount]) => {
                switch (name) {
                    case "co":
                        return {
                            amount: AirQuality.ConvertUnit(amount ?? -1, mgm3, ugm3),
                            pollutantType: this.#Config.Pollutants[name],
                            units: ugm3,
                            index: scale === "HJ6332012" ? pollutantsObj.co_iaqi_chn : undefined,
                        };
                    case "no":
                    case "no2":
                    case "so2":
                    case "o3":
                    case "nox":
                    case "pm25":
                    case "pm10":
                        return {
                            amount: amount ?? -1,
                            pollutantType: this.#Config.Pollutants[name],
                            units: ugm3,
                            index: scale === "HJ6332012" ? pollutantsObj[`${name}_iaqi_chn`] : undefined,
                        };
                    default:
                        return null;
                }
            })
            .filter(Boolean);

        Console.info("✅ CreatePollutants");
        return pollutants;
    }

    /**
     * 获取当前空气质量并转换为 WeatherKit 风格结构。
     *
     * 逻辑概览：
     * 1) 校验国家/地区是否支持空气质量；
     * 2) 拉取 realtime 数据并做可用性检查；
     * 3) 构建通用空气质量基础结构（metadata/pollutants）；
     * 4) 按 useUsa 选择 US 或 CN 口径生成 index、categoryIndex 与 primaryPollutant。
     *
     * @param {boolean} [useUsa=true]
     * 是否使用美国 AQI 口径。
     * - true: 使用 `EPA_NowCast`（usa）；
     * - false: 使用 `HJ6332012`（chn）。
     *
     * @param {boolean} [forcePrimaryPollutant=true]
     * 在 CN 口径下是否强制展示主污染物。
     * - true: 始终展示计算得到的主污染物；
     * - false: 当主污染物 index <= 50 时返回 `NOT_AVAILABLE`。
     *
     * @returns {Promise<{
     *   metadata: any,
     *   pollutants: Array<{amount: number, pollutantType: string, units: string}>,
     *   previousDayComparison: string,
     *   categoryIndex?: number,
     *   index?: number,
     *   isSignificant?: boolean,
     *   primaryPollutant?: string,
     *   scale?: string
     * }>}
     * 成功时返回完整空气质量对象；不可用时返回 temporarilyUnavailable 的降级对象。
     */
    async CurrentAirQuality(useUsa = true, forcePrimaryPollutant = true) {
        Console.info("☑️ CurrentAirQuality");
        // 统一失败兜底对象，任一关键步骤失败时直接返回。
        const failedAirQuality = {
            metadata: this.#Metadata(undefined, undefined, true),
            pollutants: [],
            previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
        };

        // 可用性判断：当前数据源不支持该国家/地区时直接返回兜底结果。
        if (!this.#Config.Availability.AirQuality.includes(this.country)) {
            Console.warn("CurrentAirQuality", `Unsupported country: ${this.country}`);
            return failedAirQuality;
        }

        // 拉取实时数据（内部已带缓存）。
        const realtime = await this.#RealTime();

        // 实时空气质量数据缺失，视为不可用。
        if (!realtime.result?.realtime?.air_quality) {
            Console.error("CurrentAirQuality", "无法获取实时空气质量数据");
            return failedAirQuality;
        }

        // 彩云以空字符串表示不支持的位置，缺少描述时仍可使用空气质量数据。
        if (realtime.result.realtime.air_quality.description?.usa === "") {
            Console.error("CurrentAirQuality", `不支持的位置`);
            return failedAirQuality;
        }

        // 构建与算法无关的基础空气质量结构。
        const particularAirQuality = {
            metadata: this.#Metadata(realtime.result.realtime.air_quality.obs_time, realtime.location),
            pollutants: this.#CreatePollutants(realtime.result.realtime.air_quality, useUsa ? undefined : "HJ6332012"),
            previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
        };

        // 缺少所选标准的 AQI 时，保留污染物浓度供其他算法计算指数。
        if (realtime.result.realtime.air_quality.aqi?.[useUsa ? "usa" : "chn"] == null) {
            return particularAirQuality.pollutants.length ? particularAirQuality : failedAirQuality;
        }

        // US 口径：直接使用 usa AQI，并按 EPA_NowCast 分类。
        if (useUsa) {
            const scale = AirQuality.Config.Scales.EPA_NowCast;
            const index = realtime.result.realtime.air_quality.aqi.usa;
            const categoryIndex = AirQuality.CategoryIndex(index, scale.categories);

            const airQuality = {
                ...particularAirQuality,
                categoryIndex,
                index,
                isSignificant: categoryIndex >= scale.categories.significantIndex,
                primaryPollutant: "NOT_AVAILABLE",
                scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
            };
            Console.info("✅ CurrentAirQuality");
            return airQuality;
        } else {
            // CN 口径：使用 chn AQI，并基于分污染物 IAQI 判定主污染物。
            const scale = AirQuality.Config.Scales.HJ6332012;
            const index = realtime.result.realtime.air_quality.aqi.chn;
            const categoryIndex = AirQuality.CategoryIndex(index, scale.categories);

            const primaryPollutant = AirQuality.PrimaryPollutant(particularAirQuality.pollutants, scale.categories);
            // 当不强制展示主污染物且整体空气质量较好（<=50）时，主污染物置为不可用。
            const isNotAvailable = !forcePrimaryPollutant && primaryPollutant.index <= 50;
            if (isNotAvailable) {
                Console.info("CurrentAirQuality", `Max index of pollutants ${primaryPollutant.pollutantType} = ${primaryPollutant.index} is <= 50, primaryPollutant will be set to NOT_AVAILABLE.`);
            }

            const airQuality = {
                ...particularAirQuality,
                categoryIndex,
                index,
                isSignificant: categoryIndex >= scale.categories.significantIndex,
                primaryPollutant: isNotAvailable ? "NOT_AVAILABLE" : primaryPollutant.pollutantType,
                scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
            };
            Console.info("✅ CurrentAirQuality");
            return airQuality;
        }
    }

    async CurrentWeather() {
        Console.info("☑️ CurrentWeather");
        const realtime = await this.#RealTime();
        if (!realtime.result) {
            Console.error("CurrentWeather", "无法获取realtime数");
            return {
                metadata: this.#Metadata(undefined, undefined, true),
            };
        }

        Console.info("✅ CurrentWeather");
        return {
            metadata: this.#Metadata(realtime.result.server_time, realtime.location),
            cloudCover: Math.round(realtime.result.realtime.cloudrate * 100),
            ...Weather.ConvertWeatherCodeField(realtime.result.realtime.skycon, this.version, this.format),
            humidity: Math.round(realtime.result.realtime.humidity * 100),
            // uvIndex: Weather.ConvertDSWRF(body?.result?.realtime?.dswrf), // ConvertDSWRF 转换不准确
            perceivedPrecipitationIntensity: realtime.result.realtime.precipitation.local.intensity,
            pressure: realtime.result.realtime.pressure / 100,
            temperature: realtime.result.realtime.temperature,
            temperatureApparent: realtime.result.realtime.apparent_temperature,
            visibility: realtime.result.realtime.visibility * 1000,
            windDirection: Math.round(realtime.result.realtime.wind.direction),
            windSpeed: realtime.result.realtime.wind.speed,
        };
    }

    async YesterdayAirQuality(useUsa = true) {
        Console.info("☑️ YesterdayAirQuality");

        const yesterdayHourly = await this.#Hourly(1, Math.trunc((Date.now() - 864e5) / 1000));
        const scale = useUsa ? AirQuality.Config.Scales.EPA_NowCast : AirQuality.Config.Scales.HJ6332012;
        const particularAirQuality = {
            previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
            pollutants: [],
            primaryPollutant: "NOT_AVAILABLE",
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };

        if (!yesterdayHourly.result) {
            Console.error("YesterdayAirQuality", "无法获取hourly数据");
            return {
                ...particularAirQuality,
                categoryIndex: -1,
                metadata: this.#Metadata(undefined, undefined, true),
            };
        }

        const { usa, chn } = yesterdayHourly.result.hourly.air_quality.aqi[0].value;
        if (usa === 0 && chn === 0) {
            Console.warn("YesterdayAirQuality", "usa和chn的AQI值都为0，不支持的位置？");
        }

        const index = useUsa ? usa : chn;
        const categoryIndex = AirQuality.CategoryIndex(index, scale.categories);
        const isSignificant = categoryIndex >= scale.categories.significantIndex;
        Console.debug(`index: ${index}`);

        Console.info("✅ YesterdayAirQuality", `categoryIndex: ${categoryIndex}`);
        return {
            ...particularAirQuality,
            index,
            categoryIndex,
            isSignificant,
            metadata: this.#Metadata(yesterdayHourly.result.server_time, yesterdayHourly.location),
        };
    }

    async ForecastHourly(hourlysteps, begin) {
        Console.info("☑️ ForecastHourly");
        const hourly = await this.#Hourly(hourlysteps, begin);
        if (!hourly.result) {
            Console.error("ForecastHourly", "Failed to get hourly data");
            return {
                metadata: this.#Metadata(undefined, undefined, true),
            };
        }

        Console.info("✅ ForecastHourly");
        return {
            metadata: this.#Metadata(hourly.result.server_time, hourly.location),
            hours: Array.from({ length: hourly.result.hourly.skycon.length }, (_, i) => ({
                cloudCover: Math.round(hourly.result.hourly.cloudrate[i].value * 100),
                // cloudCoverHighAltPct: 0, // Not given
                // cloudCoverLowAltPct: 0, // Not given
                // cloudCoverMidAltPct: 0, // Not given
                ...Weather.ConvertWeatherCodeField(hourly.result.hourly.skycon[i].value, this.version, this.format),
                // daylight: false, // Not given
                forecastStart: (new Date(hourly.result.hourly.skycon[i].datetime).getTime() / 1000) | 0,
                humidity: Math.round(hourly.result.hourly.humidity[i].value * 100),
                // perceivedPrecipitationIntensity: "", // Not given
                precipitationAmount: Weather.ConvertPrecipitationAmount(hourly.result.hourly.precipitation[i].value, this.version, this.format),
                precipitationChance: hourly.result.hourly.precipitation[i].probability,
                // precipitationIntensity: 0, // Not given
                // precipitationType: "", // Not given
                pressure: hourly.result.hourly.pressure[i].value / 100,
                // pressureTrend: "", // Not given
                // snowfallAmount: 0, // Not given
                // snowfallIntensity: 0, // Not given
                temperature: hourly.result.hourly.temperature[i].value,
                temperatureApparent: hourly.result.hourly.apparent_temperature[i].value,
                // temperatureDewPoint: 0, // Not given
                // uvIndex: 0, // Not given
                visibility: hourly.result.hourly.visibility[i].value * 1000,
                windDirection: Math.round(hourly.result.hourly.wind[i].direction),
                // windGust: 0, // Not given
                windSpeed: hourly.result.hourly.wind[i].speed,
            })),
        };
    }

    #CreateWeatherAlerts(body) {
        Console.info("☑️ CreateWeatherAlerts");
        const convertedAlerts = (Array.isArray(body?.content) ? body.content : [])
            .map(alert => {
                const issuedTime = this.#DateISOString(alert?.pubtimestamp);
                if (!issuedTime) return undefined;
                const code = String(alert?.code ?? "").trim();
                const eventName = this.#Config.WeatherAlert.Events[code.slice(0, 2)] ?? "";
                const source = String(alert?.source ?? "").trim();
                return {
                    ...(alert?.adcode ? { areaId: String(alert.adcode).trim() } : {}),
                    ...(alert?.location ? { areaName: String(alert.location).trim() } : {}),
                    certainty: "unknown",
                    description: String(alert?.title ?? "").trim(),
                    effectiveTime: issuedTime,
                    eventOnsetTime: issuedTime,
                    guidelines: [],
                    identifier: alert?.alertId,
                    issuedTime,
                    ...(eventName ? { eventName } : {}),
                    message: String(alert?.description ?? alert?.title ?? "").trim(),
                    phenomenon: eventName || "Other",
                    reportedAt: issuedTime,
                    severity: this.#Config.WeatherAlert.Severities[code.slice(2, 4)] || "unknown",
                    ...(source ? { source } : {}),
                    standard: "",
                    ...(code ? { token: code } : {}),
                    urgency: "unknown",
                };
            })
            .filter(Boolean);
        Console.info("✅ CreateWeatherAlerts");
        return {
            alerts: convertedAlerts,
            areaName: convertedAlerts.find(alert => alert?.areaName)?.areaName ?? "",
            source: convertedAlerts.find(alert => alert?.source)?.source || "彩云天气",
        };
    }

    #CreateWeatherAlertsV3CAP(body) {
        Console.info("☑️ CreateWeatherAlertsV3CAP");
        const convertedAlerts = (Array.isArray(body?.alerts) ? body.alerts : [])
            .map(alert => {
                const issuedTime = this.#DateISOString(alert?.sent_time);
                if (!issuedTime) return undefined;
                const effectiveTime = this.#DateISOString(alert?.effective_time) || issuedTime;
                const expireTime = this.#DateISOString(alert?.expires_time);
                const eventOnsetTime = this.#DateISOString(alert?.onset_time) || effectiveTime;
                const area = Array.isArray(alert?.areas) ? alert.areas.find(item => item) : undefined;
                const geocode = Array.isArray(area?.geocodes) ? area.geocodes.find(item => item?.value) : undefined;
                const source = String(alert?.sender_name ?? "").trim() || this.#Config.WeatherAlert.Sources[Number(alert?.source)] || "";
                const eventName = String(alert?.event_name ?? "").trim();
                return {
                    ...(geocode?.value ? { areaId: String(geocode.value).trim() } : {}),
                    ...(area?.area_desc ? { areaName: String(area.area_desc).trim() } : {}),
                    certainty: this.#Config.WeatherAlert.Certainties[Number(alert?.certainty)] || "unknown",
                    description: String(alert?.headline ?? "").trim(),
                    effectiveTime,
                    eventOnsetTime,
                    ...(expireTime ? { eventEndTime: expireTime, expireTime } : {}),
                    guidelines: this.#SplitWeatherAlertGuidelines(alert?.instruction),
                    identifier: alert?.id,
                    issuedTime,
                    ...(eventName ? { eventName } : {}),
                    message: String(alert?.description ?? alert?.headline ?? "").trim(),
                    phenomenon: (Array.isArray(alert?.categories) ? alert.categories : []).map(category => this.#Config.WeatherAlert.Categories[Number(category)]).find(Boolean) || eventName || "Other",
                    reportedAt: issuedTime,
                    severity: this.#Config.WeatherAlert.Severities[Number(alert?.severity)] || "unknown",
                    ...(source ? { source } : {}),
                    standard: "",
                    urgency: this.#Config.WeatherAlert.Urgencies[Number(alert?.urgency)] || "unknown",
                };
            })
            .filter(Boolean);
        Console.info("✅ CreateWeatherAlertsV3CAP");
        return {
            alerts: convertedAlerts,
            areaName: convertedAlerts.find(alert => alert?.areaName)?.areaName ?? "",
            source: convertedAlerts.find(alert => alert?.source)?.source || "彩云天气",
        };
    }

    #DateISOString(value) {
        const seconds = Number(value);
        if (!Number.isFinite(seconds) || seconds <= 0) return "";
        return new Date(seconds * 1000).toISOString();
    }

    #SplitWeatherAlertGuidelines(instruction) {
        return String(instruction ?? "")
            .split(/\r?\n/)
            .map(line => line.replace(/^\s*\d+[.、]\s*/, "").trim())
            .filter(Boolean);
    }
}

/**
 * MatchEnum - 用于比对 JSON 接口和 Flatbuffer 接口的枚举值是否一致
 *
 * 变量命名约定：
 * - jsonValue: JSON 接口返回的枚举字符串值，如 "RAIN", "MINOR"
 * - protoValue: Flatbuffer 接口返回的枚举字符串值，如 "RAIN", "MINOR"
 * - protoEnumIndex: 枚举的数字索引，如 Severity["MINOR"] = 4
 *
 * 比较逻辑：jsonValue 与 protoValue 进行字符串比较
 * 通知格式：json: {jsonValue} / proto: {protoEnumIndex}-{protoValue}
 */
class MatchEnum {
    constructor(proto, version) {
        this.Name = "MatchEnum";
        this.Version = "0.0.5";
        Console.log(`🟧 ${this.Name} v${this.Version}`);
        this.request = globalThis.$request;
        this.json = {};
        this.proto = proto;
        this.version = version;
        switch (version) {
            case "v3":
                this.enumTypes = ke;
                break;
            case "v2":
            default:
                this.enumTypes = Ee;
                break;
        }
    }

    async init() {
        if (this.request.headers.Accept) this.request.headers.Accept = "application/json";
        if (this.request.headers.accept) this.request.headers.accept = "application/json";

        try {
            this.json = await fetch(this.request).then(res => JSON.parse(res?.body ?? "{}"));
        } catch (error) {
            Console.error("初始化过程中发生错误:", error);
        }
    }

    airQuality() {
        const jsonTime = this.json?.airQuality?.metadata?.reportedTime;
        const protoTime = this.proto?.airQuality?.metadata?.reportedTime;
        const jsonValue = this.json?.airQuality?.previousDayComparison;
        const protoValue = this.proto?.airQuality?.previousDayComparison;
        const protoEnumIndex = this.enumTypes.ComparisonTrend[protoValue];
        if (jsonValue !== protoValue) {
            $notification.post("ComparisonTrend", "", `reportedTime: ${jsonTime}-${protoTime}\njson: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
        }
        this.json?.airQuality?.pollutants?.forEach(pollutant => {
            const jsonValue = pollutant?.pollutantType;
            const protoEnumIndex = this.enumTypes.PollutantType[pollutant?.pollutantType];
            const protoValue = this.enumTypes.PollutantType[protoEnumIndex];
            if (jsonValue !== protoValue) {
                $notification.post("PollutantType", "", `json: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
        this.json?.airQuality?.pollutants?.forEach(pollutant => {
            const jsonValue = pollutant?.units;
            const protoEnumIndex = this.enumTypes.UnitType[pollutant?.units];
            const protoValue = this.enumTypes.UnitType[protoEnumIndex];
            if (jsonValue !== protoValue) {
                $notification.post("UnitType", "", `json: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    weatherCondition() {
        const jsonTime = this.json?.currentWeather?.metadata?.reportedTime;
        const protoTime = this.proto?.currentWeather?.metadata?.reportedTime;
        const jsonValue = this.json?.currentWeather?.conditionCode;
        const protoValue = this.proto?.currentWeather?.conditionCode;
        let conditionCodes;
        const version = this.version;
        switch (version) {
            case "v2":
                conditionCodes = [protoValue];
                break;
            case "v3":
                conditionCodes = protoValue ?? [];
                break;
        }
        if (!conditionCodes.includes(jsonValue) && (jsonValue !== undefined || protoValue !== undefined)) {
            $notification.post("WeatherCondition", "", `reportedTime: ${jsonTime}-${protoTime}\njson: ${jsonValue}\nproto: ${protoValue}`);
        }
    }

    pressureTrend() {
        const jsonTime = this.json?.currentWeather?.metadata?.reportedTime;
        const protoTime = this.proto?.currentWeather?.metadata?.reportedTime;
        const jsonValue = this.json?.currentWeather?.pressureTrend;
        const protoValue = this.proto?.currentWeather?.pressureTrend;
        const protoEnumIndex = this.enumTypes.PressureTrend[protoValue];
        if (jsonValue !== protoValue) {
            $notification.post("PressureTrend", "", `reportedTime: ${jsonTime}-${protoTime}\njson: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
        }
    }

    conditionType() {
        this.json?.forecastNextHour?.condition?.forEach(condition => {
            const jsonValue = condition?.beginCondition;
            const jsonStartTime = condition?.startTime;
            const protoCondition = this.proto?.forecastNextHour?.condition?.find(c => c?.startTime === jsonStartTime);
            const protoValue = protoCondition?.beginCondition;
            const protoEnumIndex = this.enumTypes.ConditionType[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("ConditionType", "", `startTime: ${jsonStartTime}\njson: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    forecastToken() {
        this.json?.forecastNextHour?.condition?.forEach(condition => {
            const jsonValue = condition?.forecastToken;
            const jsonStartTime = condition?.startTime;
            const protoCondition = this.proto?.forecastNextHour?.condition?.find(c => c?.startTime === jsonStartTime);
            const protoValue = protoCondition?.forecastToken;
            const protoEnumIndex = this.enumTypes.ForecastToken[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("ForecastToken", "", `startTime: ${jsonStartTime}\njson: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    severity() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            const jsonValue = alert?.severity;
            const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.severity;
            const protoEnumIndex = this.enumTypes.Severity[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("Severity", "", `json[${i}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    significanceType() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            const jsonValue = alert?.significance;
            const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.significance;
            const protoEnumIndex = this.enumTypes.SignificanceType[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("SignificanceType", "", `json[${i}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    urgency() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            const jsonValue = alert?.urgency;
            const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.urgency;
            const protoEnumIndex = this.enumTypes.Urgency[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("Urgency", "", `json[${i}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    certainty() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            const jsonValue = alert?.certainty;
            const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.certainty;
            const protoEnumIndex = this.enumTypes.Certainty[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("Certainty", "", `json[${i}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    importanceType() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            const jsonValue = alert?.importance;
            const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.importance;
            const protoEnumIndex = this.enumTypes.ImportanceType[protoValue];
            if (jsonValue !== protoValue) {
                $notification.post("ImportanceType", "", `json[${i}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
            }
        });
    }

    responseType() {
        this.json?.weatherAlerts?.alerts?.forEach((alert, i) => {
            alert?.responses?.forEach((response, j) => {
                const jsonValue = response;
                const protoValue = this.proto?.weatherAlerts?.alerts?.[i]?.responses?.[j];
                const protoEnumIndex = this.enumTypes.ResponseType[protoValue];
                if (jsonValue !== protoValue) {
                    $notification.post("ResponseType", "", `json[${i}][${j}]: ${jsonValue}\nproto: ${protoEnumIndex}-${protoValue}`);
                }
            });
        });
    }

    placementType() {
        this.json?.news?.placements?.forEach((jsonPlacement, i) => {
            const jsonArticleIds = jsonPlacement?.articles?.map(a => a?.id) ?? [];
            const jsonHeadlines = jsonPlacement?.articles?.map(a => a?.headlineOverride) ?? [];
            // 通过 articles 的 id 或 headlineOverride 匹配对应的 proto placement
            let protoIndex = -1;
            const protoPlacement = this.proto?.news?.placements?.find((p, idx) => {
                const protoArticleIds = p?.articles?.map(a => a?.id) ?? [];
                const protoHeadlines = p?.articles?.map(a => a?.headlineOverride) ?? [];
                // 检查是否有相同的 article id 或 headline
                const matched = jsonArticleIds.some(id => protoArticleIds.includes(id)) || jsonHeadlines.some(h => h && protoHeadlines.includes(h));
                if (matched) protoIndex = idx;
                return matched;
            });
            if (protoPlacement) {
                const jsonValue = jsonPlacement?.placement;
                const protoValue = protoPlacement?.placement;
                const protoEnumIndex = this.enumTypes.PlacementType[protoValue];
                if (jsonValue !== protoValue) {
                    const headline = jsonHeadlines[0] ?? jsonArticleIds[0] ?? "";
                    $notification.post("PlacementType", "", `article: ${headline}\njson[${i}]: ${jsonValue}\nproto[${protoIndex}]: ${protoEnumIndex}-${protoValue}`);
                }
            }
        });
    }
}

class QWeather {
    static #MaximumWeatherAlertPageSize = 2 * 1024 * 1024;

    constructor(parameters, token, host = "devapi.qweather.com") {
        this.Name = "QWeather";
        this.Version = "5.3.1";
        Console.log(`🟧 ${this.Name} v${this.Version}`);
        this.endpoint = `https://${host}`;
        this.headers = { "X-QW-Api-Key": token };
        this.version = parameters.version;
        this.format = parameters.format;
        this.language =
            this.#Config.Language[
                String(parameters.language ?? "")
                    .trim()
                    .toLowerCase()
            ] ?? (String(parameters.language ?? "").trim() ? parameters.language : this.#Config.Language[""]);
        this.latitude = parameters.latitude;
        this.longitude = parameters.longitude;
        this.country = parameters.country;
        this.weatherKitLanguage = String(parameters.weatherKitLanguage ?? parameters.language ?? "").trim() || "zh-CN";
    }

    #cache = {
        airQualityCurrent: {},
    };

    #Config = {
        Language: {
            "": "zh",
            en: "en",
            "en-au": "en",
            "en-ca": "en",
            "en-gb": "en",
            "en-us": "en",
            ja: "ja",
            "ja-jp": "ja",
            zh: "zh",
            "zh-cn": "zh-hans",
            "zh-sg": "zh-hans",
            "zh-hans": "zh-hans",
            "zh-hans-cn": "zh-hans",
            "zh-hant-hk": "zh-hant",
            "zh-hant-mo": "zh-hant",
            "zh-hant-tw": "zh-hant",
            "zh-hk": "zh-hant",
            "zh-mo": "zh-hant",
            "zh-tw": "zh-hant",
        },
        Pollutants: {
            co: "CO",
            no: "NO",
            no2: "NO2",
            so2: "SO2",
            o3: "OZONE",
            nox: "NOX",
            pm25: "PM2_5",
            pm2p5: "PM2_5",
            pm10: "PM10",
            other: "NOT_AVAILABLE",
            na: "NOT_AVAILABLE",
            undefined: "NOT_AVAILABLE",
            null: "NOT_AVAILABLE",
        },
        Units: {
            "μg/m3": "MICROGRAMS_PER_CUBIC_METER",
            "mg/m3": "MILLIGRAMS_PER_CUBIC_METER",
            ppb: "PARTS_PER_BILLION",
            ppm: "PARTS_PER_MILLION",
        },
        WeatherAlert: {
            // QWeather 没有提供 CAP category，本表按官方事件名称映射；具体类别必须先于 Met 匹配。
            // QWeather does not provide CAP category; this table maps official event names, with specific categories matched before Met.
            EventCategories: [
                {
                    category: "Geo",
                    codes: [
                        [1013, 1013],
                        [1037, 1037],
                        [1241, 1251],
                        [1603, 1603],
                        [2032, 2032],
                        [2159, 2159],
                        [2163, 2163],
                        [2320, 2323],
                        [2348, 2348],
                        [2363, 2363],
                        [2373, 2373],
                        [2378, 2378],
                        [2399, 2400],
                        [3140, 3140],
                        [3144, 3144],
                    ],
                },
                {
                    category: "Safety",
                    codes: [
                        [1044, 1045],
                        [1218, 1218],
                        [2419, 2420],
                        [2713, 2713],
                    ],
                },
                { category: "Security", codes: [] },
                { category: "Rescue", codes: [] },
                {
                    category: "Fire",
                    codes: [
                        [1025, 1026],
                        [1041, 1041],
                        [1077, 1077],
                        [1084, 1084],
                        [1605, 1605],
                        [2005, 2005],
                        [2132, 2132],
                        [2158, 2158],
                        [2192, 2192],
                        [2207, 2207],
                        [2302, 2302],
                        [2349, 2349],
                        [2414, 2414],
                        [2743, 2743],
                        [3139, 3139],
                    ],
                },
                {
                    category: "Health",
                    codes: [
                        [1024, 1024],
                        [1042, 1042],
                        [1066, 1066],
                        [1068, 1069],
                        [1071, 1072],
                        [1082, 1082],
                        [1210, 1210],
                        [2851, 2851],
                    ],
                },
                {
                    category: "Env",
                    codes: [
                        [1029, 1029],
                        [1032, 1032],
                        [1067, 1067],
                        [1074, 1074],
                        [1217, 1217],
                        [1271, 1274],
                        [2202, 2202],
                        [2374, 2374],
                        [2389, 2389],
                        [2413, 2413],
                        [2527, 2527],
                    ],
                },
                {
                    category: "Transport",
                    codes: [
                        [1021, 1021],
                        [1046, 1046],
                        [1057, 1057],
                        [2077, 2078],
                        [2300, 2301],
                        [2328, 2328],
                        [2360, 2360],
                        [2375, 2376],
                        [2385, 2388],
                        [2415, 2415],
                        [2554, 2554],
                        [2722, 2723],
                        [2791, 2797],
                    ],
                },
                {
                    category: "Infra",
                    codes: [
                        [1081, 1081],
                        [1203, 1204],
                        [1216, 1216],
                        [1221, 1221],
                    ],
                },
                { category: "CBRNE", codes: [] },
                {
                    category: "Other",
                    codes: [
                        [2166, 2166],
                        [3106, 3106],
                        [3147, 3147],
                        [9999, 9999],
                    ],
                },
                {
                    category: "Met",
                    codes: [
                        [1001, 1089],
                        [1201, 1221],
                        [1241, 1251],
                        [1271, 1274],
                        [1601, 1610],
                        [1701, 1710],
                        [1801, 1805],
                        [2001, 2007],
                        [2029, 2033],
                        [2050, 2054],
                        [2070, 2085],
                        [2100, 2109],
                        [2111, 2111],
                        [2120, 2135],
                        [2150, 2150],
                        [2152, 2168],
                        [2190, 2193],
                        [2200, 2205],
                        [2207, 2221],
                        [2300, 2309],
                        [2311, 2328],
                        [2330, 2333],
                        [2341, 2341],
                        [2343, 2343],
                        [2345, 2346],
                        [2348, 2400],
                        [2409, 2409],
                        [2411, 2426],
                        [2501, 2502],
                        [2521, 2532],
                        [2550, 2554],
                        [2581, 2581],
                        [2601, 2620],
                        [2641, 2641],
                        [2713, 2713],
                        [2722, 2723],
                        [2743, 2743],
                        [2749, 2749],
                        [2751, 2753],
                        [2755, 2756],
                        [2791, 2797],
                        [2801, 2804],
                        [2839, 2853],
                        [2873, 2874],
                        [3101, 3107],
                        [3131, 3148],
                    ],
                },
            ],
        },
        Availability: {
            Minutely: ["CN", "HK", "MO"],
            AirQuality: ["AD", "BE", "BG", "CA", "CN", "HR", "CZ", "DK", "FI", "FR", "DE", "GI", "GR", "HK", "HU", "IE", "JP", "KR", "LV", "LT", "MO", "MT", "NL", "MK", "NO", "PL", "PT", "RO", "RS", "SG", "SK", "SI", "ES", "SE", "CH", "TW", "TH", "GB", "US"],
        },
    };

    static async GetLocationsGrid(qweatherCache, setCache) {
        Console.info("☑️ GetLocationsGrid");
        const locationsGrid = qweatherCache?.locationsGrid;
        // cache within 30 days
        if (locationsGrid?.lastUpdated && locationsGrid.lastUpdated + 30 * 24 * 60 * 60 * 1000 > Date.now()) {
            Console.info("✅ GetLocationsGrid", "Cache found!");
            return locationsGrid.data;
        } else {
            Console.info("⚠️ GetLocationsGrid", "Cache not found or stale, fetching...");
            const response = await fetch({
                headers: locationsGrid?.etag ? { "If-None-Match": locationsGrid?.etag } : undefined,
                url: "https://raw.githubusercontent.com/NSRingo/QWeather-Location-Grid/refs/heads/main/data/qweather-china-city-list-grid.json",
            });

            if (response.status === 304) {
                Console.info("✅ GetLocationsGrid", "Cache not modified");
                setCache({ ...qweatherCache, locationsGrid: { ...locationsGrid, lastUpdated: Date.now() } });
                return locationsGrid.data;
            }

            const newLocationsGrid = JSON.parse(response.body);
            setCache({
                ...qweatherCache,
                locationsGrid: { etag: response.headers.ETag, lastUpdated: Date.now(), data: newLocationsGrid },
            });
            Console.info("✅ GetLocationsGrid");
            return newLocationsGrid;
        }
    }

    // Codes by Claude AI
    static GetLocationInfo(locationsGrid, latitude, longitude) {
        Console.info("☑️ GetLocationInfo");

        const { gridSize, grid } = locationsGrid;

        // Haversine距离计算
        const distance = (lat1, lng1, lat2, lng2) => {
            const R = 6371; // 地球半径(km)
            const dLat = ((lat2 - lat1) * Math.PI) / 180;
            const dLng = ((lng2 - lng1) * Math.PI) / 180;
            const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
            return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        };

        const getNearbyGridKeys = (lat, lng, radius = 2) => {
            const centerX = Math.floor(lng / gridSize);
            const centerY = Math.floor(lat / gridSize);
            const keys = [];

            for (let dx = -radius; dx <= radius; dx++) {
                for (let dy = -radius; dy <= radius; dy++) {
                    keys.push(`${centerX + dx},${centerY + dy}`);
                }
            }

            return keys;
        };

        const findNearestFast = (lat, lng) => {
            const keys = getNearbyGridKeys(lat, lng, 2);
            let nearest = null;
            let minDist = Number.POSITIVE_INFINITY;

            for (const key of keys) {
                const locations = grid[key];
                if (!locations) continue;

                for (const loc of locations) {
                    const dist = distance(lat, lng, loc.latitude, loc.longitude);
                    if (dist < minDist) {
                        minDist = dist;
                        nearest = loc;
                    }
                }
            }

            return nearest;
        };

        const nearest = findNearestFast(latitude, longitude);
        Console.info("✅ GetLocationInfo");
        return nearest;
    }

    /**
     * 从 FlatBuffer 的 QWeather 预警页面链接中提取地区标识。
     * Extract the location identifier from a FlatBuffer QWeather severe-weather URL.
     * @param {string | null | undefined} value 预警页面链接 / Severe-weather URL.
     * @returns {string | undefined} 地区标识 / Location identifier.
     */
    static ParseWeatherAlertPageURL(value) {
        try {
            const url = new URL(value);
            if (url.protocol !== "https:" || url.hostname !== "www.qweather.com") return undefined;
            if (url.search !== "?from=AppleWeatherService" || url.hash) return undefined;
            return decodeURIComponent(url.pathname).match(/^\/{1,2}(?:en\/)?severe-weather\/([^/]+)\.html$/)?.[1];
        } catch {
            return undefined;
        }
    }

    /**
     * 生成 QWeather 灾害预警页面链接。
     * Build a QWeather severe-weather page URL.
     * @param {string} identifier 地区标识 / Location identifier.
     * @param {string} language WeatherKit 语言 / WeatherKit language.
     * @param {boolean} includeAppleSource 是否附加 Apple 来源参数 / Whether to append the Apple source parameter.
     * @returns {URL} QWeather 页面链接 / QWeather page URL.
     */
    static BuildWeatherAlertPageURL(identifier, language = "zh-CN", includeAppleSource = true) {
        identifier = identifier?.trim();
        const url = new URL("https://www.qweather.com");
        url.pathname = language.toLowerCase().startsWith("en") ? `/en/severe-weather/${identifier}.html` : `/severe-weather/${identifier}.html`;
        if (includeAppleSource) url.searchParams.set("from", "AppleWeatherService");
        return url;
    }

    /**
     * 生成内部使用的 Apple 天气预警详情链接。
     * Build the internally rewritten Apple weather alert details URL.
     * @param {string} identifier 地区标识 / Location identifier.
     * @param {string} language WeatherKit 语言 / WeatherKit language.
     * @returns {string} Apple 预警详情链接 / Apple alert details URL.
     */
    static BuildAppleAlertDetailsURL(identifier, language = "zh-CN") {
        return `https://weatherkit.apple.com/alertDetails/index.html?ids=${encodeURIComponent(identifier)}&lang=${encodeURIComponent(language)}&party=qweather`;
    }

    /**
     * 从 QWeather HTML 提取原始预警来源记录。
     * Extract raw alert source records from QWeather HTML.
     * @param {string} html QWeather 页面 HTML / QWeather page HTML.
     * @returns {{alerts: Array<object>, areaName: string, source: string}} 提取后的来源集合 / Extracted source collection.
     */
    static ExtractWeatherAlertPage(html) {
        const sourceHtml = String(html ?? "");
        let city = QWeather.#FirstWeatherAlertPageMatch(sourceHtml, /<h1[^>]*class=["'][^"']*c-submenu__location[^"']*["'][^>]*>([\s\S]*?)<\/h1>/i);
        if (!city) {
            const titleText = QWeather.#FirstWeatherAlertPageMatch(sourceHtml, /<title>([\s\S]*?)<\/title>/i);
            city = titleText.replace(/\s*(?:severe weather warning|灾害预警|天气预警).*$/i, "").trim();
        }
        const administration = QWeather.#FirstWeatherAlertPageMatch(sourceHtml, /<span[^>]*class=["'][^"']*c-submenu__location-adm[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
        const dataSource = QWeather.#FirstWeatherAlertPageMatch(sourceHtml, /<a[^>]*class=["'][^"']*data-source__txt[^"']*["'][^>]*>([\s\S]*?)<\/a>/i)
            .replace(/^(?:预警数据来源|Warning data source)\s*[:：]\s*/i, "")
            .trim();
        const starts = Array.from(sourceHtml.matchAll(/<div[^>]*class=["']([^"']*\bc-city-warning-events\b[^"']*)["'][^>]*>/gi), match => ({
            index: match.index,
            contentStart: match.index + match[0].length,
            className: match[1],
        }));
        const alerts = [];

        for (const [index, start] of starts.entries()) {
            let end = index + 1 < starts.length ? starts[index + 1].index : sourceHtml.length;
            const nearby = sourceHtml.indexOf('<div class="c-city-warning-around">', start.contentStart);
            if (nearby !== -1 && nearby < end) end = nearby;
            const block = sourceHtml.slice(start.contentStart, end);
            const description = QWeather.#FirstWeatherAlertPageMatch(block, /<h3[^>]*>([\s\S]*?)<\/h3>/i);
            const issueText = QWeather.#FirstWeatherAlertPageMatch(block, /<p[^>]*>\s*((?:Issue\s+date|发布\s*日期)\s*[:：][\s\S]*?)<\/p>/i)
                .replace(/^(?:Issue\s+date|发布\s*日期)\s*[:：]\s*/i, "")
                .trim();
            const message = QWeather.#FirstWeatherAlertPageMatch(block, /<p[^>]*class=["'][^"']*warning-events__txt[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
            const standardBlock = block.match(/<div[^>]*class=["'][^"']*warning-explain[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "";
            const standard = QWeather.#FirstWeatherAlertPageMatch(standardBlock, /<h4[^>]*>[\s\S]*?<\/h4>\s*<p[^>]*>([\s\S]*?)<\/p>/i);
            const guideBlock = block.match(/<div[^>]*class=["'][^"']*warning-defense__txt[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? "";
            const guidelines = Array.from(guideBlock.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi), match =>
                QWeather.#DecodeWeatherAlertPageHTML(match[1])
                    .replace(/^\s*\d+[.、]\s*/, "")
                    .trim(),
            ).filter(Boolean);
            const normalizedIssueText = issueText && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(issueText) ? `${issueText.replace(" ", "T")}+08:00` : issueText;
            const issueDate = new Date(normalizedIssueText);
            if ((!description && !message) || Number.isNaN(issueDate.getTime())) continue;
            const headline = description || message;
            const parsedHeadline = QWeather.#ParseWeatherAlertPageHeadline(headline);
            const source = parsedHeadline.source || dataSource || "QWeather";

            const severitySource = `${start.className} ${description}`.toLowerCase();
            let severity = "unknown";
            switch (true) {
                case /warning--red|红色|\bred\b/.test(severitySource):
                    severity = "extreme";
                    break;
                case /warning--orange|橙色|\borange\b/.test(severitySource):
                    severity = "severe";
                    break;
                case /warning--yellow|黄色|\byellow\b/.test(severitySource):
                    severity = "moderate";
                    break;
                case /warning--blue|蓝色|\bblue\b/.test(severitySource):
                    severity = "minor";
                    break;
            }

            alerts.push({
                description: headline,
                ...(parsedHeadline.eventName ? { eventName: parsedHeadline.eventName } : {}),
                guidelines,
                issuedTime: issueDate.toISOString(),
                message,
                reportedAt: issueDate.toISOString(),
                severity,
                source,
                standard,
            });
        }

        return {
            alerts,
            areaName: city || administration,
            source: alerts.find(alert => alert?.source)?.source || dataSource || "QWeather",
        };
    }

    /**
     * 抓取并提取 QWeather 灾害预警页面。
     * Fetch and extract a QWeather severe-weather page.
     * @param {string} identifier 地区标识 / Location identifier.
     * @param {string} language WeatherKit 语言 / WeatherKit language.
     * @param {Record<string, string | string[] | undefined>} requestHeaders 原请求头 / Original request headers.
     * @returns {Promise<{alerts: Array<object>, areaName: string, source: string}>} 来源集合 / Source collection.
     */
    static async FetchWeatherAlertPage(identifier, language = "zh-CN", requestHeaders = {}) {
        const sourceUrl = QWeather.BuildWeatherAlertPageURL(identifier, language);
        const normalizedHeaders = Object.fromEntries(Object.entries(requestHeaders).map(([key, value]) => [key.toLowerCase(), value]));
        const sourceHeaders = {
            Accept: "text/html,application/xhtml+xml",
            "Accept-Language": normalizedHeaders["accept-language"] ?? language,
            Referer: "https://www.qweather.com/",
        };
        if (normalizedHeaders["user-agent"]) sourceHeaders["User-Agent"] = normalizedHeaders["user-agent"];

        Console.info("☑️ QWeather.FetchWeatherAlertPage", `url: ${sourceUrl}`, `language: ${language}`);
        const sourceResponse = await fetch({
            url: sourceUrl.toString(),
            headers: sourceHeaders,
            "auto-cookie": false,
        });
        const contentType = sourceResponse.headers?.["Content-Type"] ?? sourceResponse.headers?.["content-type"] ?? "";
        Console.info("QWeather.FetchWeatherAlertPage", `status: ${sourceResponse.statusCode ?? sourceResponse.status}`, `contentType: ${contentType || "undefined"}`);
        if (!sourceResponse.ok) {
            Console.warn("QWeather.FetchWeatherAlertPage", `upstreamStatus: ${sourceResponse.statusCode ?? sourceResponse.status}`);
            return { alerts: [], areaName: "", source: "QWeather" };
        }
        if (!contentType.toLowerCase().includes("text/html")) {
            Console.warn("QWeather.FetchWeatherAlertPage", `unexpectedContentType: ${contentType || "undefined"}`);
            return { alerts: [], areaName: "", source: "QWeather" };
        }
        const html = String(sourceResponse.body ?? "");
        const sourceSize = new TextEncoder().encode(html).byteLength;
        Console.debug("QWeather.FetchWeatherAlertPage", `bodyBytes: ${sourceSize}`);
        if (sourceSize > QWeather.#MaximumWeatherAlertPageSize) throw new RangeError("QWeather alert page is too large");

        const extracted = QWeather.ExtractWeatherAlertPage(html);
        Console.info("✅ QWeather.FetchWeatherAlertPage", `alerts: ${extracted.alerts.length}`, `source: ${extracted.source}`);
        const areaId = identifier.match(/-(\d+)$/)?.[1];
        return {
            ...extracted,
            alerts: extracted.alerts.map(alert => ({
                ...alert,
                ...(areaId && !alert.areaId ? { areaId } : {}),
                ...(extracted.areaName && !alert.areaName ? { areaName: extracted.areaName } : {}),
            })),
        };
    }

    async GeoAPI(path = "city/lookup") {
        Console.info("☑️ GeoAPI");
        const request = {
            url: `${this.endpoint}/geo/v2/${path}?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let metadata;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200":
                    metadata = {
                        attributionUrl: body?.location?.[0]?.fxLink,
                        latitude: body?.location?.[0]?.lat,
                        longitude: body?.location?.[0]?.lon,
                        providerName: "和风天气",
                        locationID: body?.location?.[0]?.id,
                    };
                    break;
                default:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`GeoAPI: ${error}`);
        } finally {
            Console.debug(`metadata: ${JSON.stringify(metadata, null, 2)}`);
            Console.info("✅ GeoAPI");
        }
        return metadata;
    }

    /**
     * 拉取 QWeather weatheralert/v1/current，并标准化为 WeatherAlerts.Build 可消费的来源结构。
     * Fetch QWeather weatheralert/v1/current and normalize it for WeatherAlerts.Build.
     * @returns {Promise<{metadata: object, detailsUrl: string, alerts: Array<object>, areaName: string, source: string}>} WeatherKit 顶级预警对象 / Top-level WeatherKit alert object.
     */
    async WeatherAlert() {
        Console.info("☑️ WeatherAlert");
        const failedWeatherAlerts = {
            metadata: {
                attributionUrl: "https://developer.qweather.com/attribution.html",
            },
            detailsUrl: `https://weatherkit.apple.com/alertDetails/index.html?ids=${this.latitude},${this.longitude}&lang=${encodeURIComponent(this.weatherKitLanguage)}&party=QWeather`,
            alerts: [],
            areaName: "",
            source: "国家预警信息发布中心",
        };
        const request = {
            url: `${this.endpoint}/weatheralert/v1/current/${this.latitude}/${this.longitude}?lang=${this.language}`,
            headers: {
                ...this.headers,
                Accept: "application/json",
            },
        };
        let weatherAlerts = failedWeatherAlerts;
        try {
            const response = await fetch(request);
            const body = JSON.parse(response?.body ?? "{}");
            if (response?.ok === false) {
                Console.warn("WeatherAlert", `upstreamStatus: ${response.statusCode ?? response.status}`);
                return failedWeatherAlerts;
            }
            if (!body?.metadata || !Array.isArray(body?.alerts)) throw Error(JSON.stringify(body?.error ?? body?.code ?? body));
            weatherAlerts = { ...failedWeatherAlerts, ...this.#CreateWeatherAlerts(body) };
        } catch (error) {
            Console.error(`WeatherAlert: ${error}`);
        } finally {
            Console.info("✅ WeatherAlert");
        }
        return weatherAlerts;
    }

    /**
     * 拉取 QWeather 灾害预警页面，并生成 WeatherKit 顶级预警对象。
     * Fetch a QWeather severe-weather page and build a top-level WeatherKit alert object.
     * @param {string | URL | null | undefined} url QWeather 预警页面链接 / QWeather severe-weather page URL.
     * @returns {Promise<object | undefined>} WeatherKit 顶级预警对象 / Top-level WeatherKit alert object.
     */
    async WeatherAlertWeb(url) {
        Console.info("☑️ WeatherAlertWeb");
        const identifier = QWeather.ParseWeatherAlertPageURL(url);
        if (!identifier) {
            Console.info("✅ WeatherAlertWeb", "Unsupported URL");
            return undefined;
        }
        const failedWeatherAlerts = {
            metadata: {
                attributionUrl: String(url),
            },
            detailsUrl: QWeather.BuildAppleAlertDetailsURL(identifier, this.weatherKitLanguage),
            alerts: [],
            areaName: "",
            source: "QWeather",
        };
        let weatherAlerts = failedWeatherAlerts;
        try {
            weatherAlerts = { ...failedWeatherAlerts, ...(await QWeather.FetchWeatherAlertPage(identifier, this.weatherKitLanguage)) };
        } catch (error) {
            Console.error(`WeatherAlertWeb: ${error}`);
        } finally {
            Console.info("✅ WeatherAlertWeb");
        }
        return weatherAlerts;
    }

    async WeatherNow() {
        Console.info("☑️ WeatherNow");
        const request = {
            url: `${this.endpoint}/v7/weather/now?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let currentWeather;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    currentWeather = {
                        metadata: {
                            attributionUrl: body?.fxLink,
                            expireTime: timeStamp + 60 * 60,
                            language: "zh-CN", // `${this.language}-${this.country}`,
                            latitude: this.latitude,
                            longitude: this.longitude,
                            providerLogo: providerNameToLogo("和风天气", this.version),
                            providerName: "和风天气",
                            readTime: timeStamp,
                            reportedTime: (new Date(body?.now?.pubTime).getTime() / 1000) | 0,
                            temporarilyUnavailable: false,
                            sourceType: "STATION",
                        },
                        cloudCover: Number.parseInt(body?.now?.cloud, 10),
                        ...Weather.ConvertWeatherCodeField(body?.now?.text, this.version, this.format),
                        humidity: Number.parseInt(body?.now?.humidity, 10),
                        perceivedPrecipitationIntensity: Number.parseFloat(body?.now?.precip),
                        pressure: Number.parseFloat(body?.now?.pressure),
                        temperature: Number.parseFloat(body?.now?.temp),
                        temperatureApparent: Number.parseFloat(body?.now?.feelsLike),
                        temperatureDewPoint: Number.parseFloat(body?.now?.dew),
                        visibility: Number.parseFloat(body?.now?.vis) * 1000,
                        windDirection: Number.parseInt(body?.now?.wind360, 10),
                        windSpeed: Number.parseFloat(body?.now?.windSpeed),
                    };
                    break;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`WeatherNow: ${error}`);
        } finally {
            //Console.debug(`currentWeather: ${JSON.stringify(currentWeather, null, 2)}`);
            Console.info("✅ WeatherNow");
        }
        return currentWeather;
    }

    async AirNow() {
        Console.info("☑️ AirNow");
        const request = {
            url: `${this.endpoint}/v7/air/now?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let airQuality;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    airQuality = {
                        metadata: {
                            attributionUrl: body?.fxLink,
                            expireTime: timeStamp + 60 * 60,
                            language: "zh-CN", // `${this.language}-${this.country}`,
                            latitude: this.latitude,
                            longitude: this.longitude,
                            providerLogo: providerNameToLogo("和风天气", this.version),
                            providerName: "和风天气",
                            readTime: timeStamp,
                            reportedTime: (new Date(body?.now?.pubTime).getTime() / 1000) | 0,
                            temporarilyUnavailable: false,
                            sourceType: "STATION",
                        },
                        categoryIndex: Number.parseInt(body?.now?.level, 10),
                        index: Number.parseInt(body?.now?.aqi, 10),
                        isSignificant: false,
                        pollutants: this.#CreatePollutantsV7(body?.now),
                        previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
                        primaryPollutant: this.#Config.Pollutants[body?.now?.primary] || "NOT_AVAILABLE",
                        scale: "HJ6332012",
                    };
                    if (body?.refer?.sources?.[0]) airQuality.metadata.providerName += `\n数据源: ${body?.refer?.sources?.[0]}`;
                    break;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`AirNow: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ AirNow");
        }
        return airQuality;
    }

    async #AirQualityCurrent() {
        Console.info("☑️ AirQualityCurrent");

        if (this.#cache.airQualityCurrent?.metadata?.tag && !this.#cache.airQualityCurrent?.error) {
            Console.info("✅ AirQualityCurrent", "Using cache");
            return this.#cache.airQualityCurrent;
        }

        const request = {
            url: `${this.endpoint}/airquality/v1/current/${this.latitude}/${this.longitude}`,
            headers: this.headers,
        };
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.error) {
                case undefined: {
                    this.#cache.airQualityCurrent = body;
                    return body;
                }
                default:
                    throw Error(JSON.stringify(body?.error, null, 2));
            }
        } catch (error) {
            Console.error(`AirQualityCurrent: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ AirQualityCurrent");
        }
        return {};
    }

    async Minutely() {
        Console.info("☑️ Minutely");
        // 判断可用性：当前数据源不支持这个国家/地区
        if (!this.#Config.Availability.Minutely.includes(this.country)) {
            Console.warn("Minutely", `Unsupported country: ${this.country}`);
            return;
        }

        const request = {
            url: `${this.endpoint}/v7/minutely/5m?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let forecastNextHour;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    const reportedTime = Math.trunc(new Date(body?.updateTime).getTime() / 1000);
                    let minuteStemp = new Date(body?.updateTime).setSeconds(0, 0);
                    minuteStemp = minuteStemp.valueOf() / 1000;
                    forecastNextHour = {
                        metadata: {
                            attributionUrl: body?.fxLink,
                            expireTime: timeStamp + ForecastNextHour.ExpirationInterval,
                            language: "zh-CN", // `${this.language}-${this.country}`, // body?.lang,
                            latitude: this.latitude,
                            longitude: this.longitude,
                            providerLogo: providerNameToLogo("和风天气", this.version),
                            providerName: "和风天气",
                            readTime: timeStamp,
                            reportedTime,
                            temporarilyUnavailable: false,
                            sourceType: "MODELED",
                        },
                        condition: [],
                        forecastEnd: 0,
                        forecastStart: minuteStemp,
                        minutes: body?.minutely
                            ?.map((minutely, index) => {
                                const minute = {
                                    perceivedPrecipitationIntensity: 0,
                                    precipitationChance: 0,
                                    precipitationIntensity: Number.parseFloat(minutely.precip) * 12,
                                    startTime: new Date(minutely.fxTime) / 1000,
                                };
                                let minutes = [{ ...minute }, { ...minute }, { ...minute }, { ...minute }, { ...minute }];
                                minutes = minutes.map((minute, index) => {
                                    minute.startTime = minute.startTime + index * 60;
                                    return minute;
                                });
                                return minutes;
                            })
                            .flat(Number.POSITIVE_INFINITY),
                        summary: [],
                    };
                    forecastNextHour.minutes.length = Math.min(85, forecastNextHour.minutes.length);
                    forecastNextHour.forecastEnd = minuteStemp + 60 * forecastNextHour.minutes.length;
                    forecastNextHour.minutes = ForecastNextHour.Minute(forecastNextHour.minutes, body?.summary, "mmph");
                    forecastNextHour.summary = ForecastNextHour.Summary(forecastNextHour.minutes, this.version, this.format);
                    forecastNextHour.condition = ForecastNextHour.Condition(forecastNextHour.summary, this.version);
                    break;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`Minutely: ${error}`);
        } finally {
            //Console.debug(`forecastNextHour: ${JSON.stringify(forecastNextHour, null, 2)}`);
            Console.info("✅ Minutely");
        }
        return forecastNextHour;
    }

    async Hourly(hours = 168) {
        Console.info("☑️ Hourly", `host: ${this.host}`);
        const request = {
            url: `${this.endpoint}/v7/weather/${hours}h?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let forecastHourly;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    forecastHourly = {
                        metadata: {
                            attributionUrl: body?.fxLink,
                            expireTime: timeStamp + 60 * 60,
                            language: "zh-CN", // `${this.language}-${this.country}`, // body?.lang,
                            latitude: this.latitude,
                            longitude: this.longitude,
                            providerLogo: providerNameToLogo("和风天气", this.version),
                            providerName: "和风天气",
                            readTime: timeStamp,
                            // WeatherKit metadata 的 uint 时间字段使用 Unix epoch 秒，不能写入 Date 的毫秒值。
                            reportedTime: Math.trunc(new Date(body?.updateTime).getTime() / 1000),
                            temporarilyUnavailable: false,
                            sourceType: "STATION",
                        },
                        hours: body?.hourly?.map(hourly => {
                            return {
                                cloudCover: Number.parseInt(hourly?.cloud, 10),
                                // cloudCoverHighAltPct: 0, // Not given
                                // cloudCoverLowAltPct: 0, // Not given
                                // cloudCoverMidAltPct: 0, // Not given
                                ...Weather.ConvertWeatherCodeField(hourly?.text, this.version, this.format),
                                // daylight: false, // Not given
                                forecastStart: (new Date(hourly?.fxTime).getTime() / 1000) | 0,
                                humidity: Number.parseInt(hourly?.humidity, 10),
                                // perceivedPrecipitationIntensity: "", // Not given
                                precipitationAmount: Weather.ConvertPrecipitationAmount(Number.parseFloat(hourly?.precip), this.version, this.format),
                                precipitationChance: Number.parseInt(hourly?.pop, 10),
                                precipitationIntensity: Number.parseInt(hourly?.precip, 10),
                                // precipitationType: "", // Not given
                                pressure: Number.parseFloat(hourly?.pressure),
                                // pressureTrend: "", // Not given
                                // snowfallAmount: 0, // Not given
                                // snowfallIntensity: 0, // Not given
                                temperature: Number.parseFloat(hourly?.temp),
                                // temperatureApparent: 0, // Not given
                                temperatureDewPoint: Number.parseFloat(hourly?.dew),
                                // uvIndex: 0, // Not given
                                // visibility: 0, // Not given
                                windDirection: Number.parseInt(hourly?.wind360, 10),
                                // windGust: 0, // Not given
                                windSpeed: Number.parseFloat(hourly?.windSpeed),
                            };
                        }),
                    };
                    break;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`Hourly: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(forecastHourly, null, 2)}`);
            Console.info("✅ Hourly");
        }
        return forecastHourly;
    }

    async Daily(days = 10) {
        Console.info("☑️ Daily", `host: ${this.host}`);
        const request = {
            url: `${this.endpoint}/v7/weather/${days}d?location=${this.longitude},${this.latitude}`,
            headers: this.headers,
        };
        let forecastDaily;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    const reportedTime = new Date(body?.updateTime);
                    const metadata = {
                        attributionUrl: body?.fxLink,
                        expireTime: timeStamp + 60 * 60,
                        language: "zh-CN", // `${this.language}-${this.country}`, // body?.lang,
                        latitude: this.latitude,
                        longitude: this.longitude,
                        providerLogo: providerNameToLogo("和风天气", this.version),
                        providerName: "和风天气",
                        readTime: timeStamp,
                        // WeatherKit metadata 的 uint 时间字段使用 Unix epoch 秒，不能写入 Date 的毫秒值。
                        reportedTime: Math.trunc(reportedTime.getTime() / 1000),
                        temporarilyUnavailable: false,
                        sourceType: "STATION",
                    };
                    const timezoneOffset = reportedTime.getTimezoneOffset();
                    forecastDaily = {
                        metadata: metadata,
                        days: body?.daily?.map(daily => {
                            const timeStamp = ((Date.parse(daily?.fxDate) / 1000) | 0) + timezoneOffset * 60; // 本地转 Unix 时间戳
                            return {
                                forecastStart: timeStamp,
                                forecastEnd: timeStamp + 24 * 3600, // 24 hours
                                // conditionCode: Weather.ConvertWeatherCode(daily?.textDay), // Not given (用白天数据代替)
                                // humidity 用一整天的数据代替
                                // humidityMax: daily?.humidity, // Not Accurate
                                // humidityMin: daily?.humidity, // Not Accurate
                                maxUvIndex: Number.parseInt(daily?.uvIndex, 10),
                                moonPhase: Weather.ConvertMoonPhase(daily?.moonPhase),
                                moonrise: this.#ConvertTimeStamp(daily?.fxDate, daily?.moonrise),
                                moonset: this.#ConvertTimeStamp(daily?.fxDate, daily?.moonset),
                                // QWeather does not provide WeatherKit's paired by-type totals.
                                // Keep Apple's scalar/by-type amount pair atomic during the merge.
                                // precipitationAmountByType: [], // Not given
                                // precipitationChance: 0, // Not given
                                // precipitationType: "", // Not given
                                // snowfallAmount: 0, // Not given
                                // solarMidnight: 0, // Not given
                                // solarNoon: 0, // Not given
                                sunrise: this.#ConvertTimeStamp(daily?.fxDate, daily?.sunrise),
                                // sunriseAstronomical: 0, // Not given
                                // sunriseCivil: 0, // Not given
                                // sunriseNautical: 0, // Not given
                                sunset: this.#ConvertTimeStamp(daily?.fxDate, daily?.sunset),
                                // sunsetAstronomical: 0, // Not given
                                // sunsetCivil: 0, // Not given
                                // sunsetNautical: 0, // Not given
                                temperatureMax: Number.parseFloat(daily?.tempMax),
                                // temperatureMaxTime: 0, // Not given
                                temperatureMin: Number.parseFloat(daily?.tempMin),
                                // temperatureMinTime: 0, // Not given
                                // visibilityMax: 0, // Not given
                                // visibilityMin: 0, // Not given
                                // windGustSpeedMax: 0, // Not given
                                windSpeedAvg: (Number.parseFloat(daily?.windSpeedDay) * 7 + Number.parseFloat(daily?.windSpeedNight) * 17) / 24, // 加权平均：白天7小时，晚上17小时
                                // windSpeedMax: 0, // Not given
                                daytimeForecast: {
                                    forecastStart: timeStamp + 7 * 3600, // 7 hours
                                    forecastEnd: timeStamp + 7 * 3600 + 12 * 3600, // 7 + 12 hours
                                    // cloudCover: 0, // Not given
                                    // cloudCoverHighAltPct: 0, // Not given
                                    // cloudCoverLowAltPct: 0, // Not given
                                    // cloudCoverMidAltPct: 0, // Not given
                                    ...Weather.ConvertWeatherCodeField(daily?.textDay, this.version, this.format),
                                    // humidity 用一整天的数据代替
                                    // humidityMax: daily?.humidity, // Not Accurate
                                    // humidityMin: daily?.humidity, // Not Accurate
                                    // The daily total cannot be reused as a daytime-only accumulated amount.
                                    // precipitationAmountByType: [], // Not given
                                    // precipitationChance: 0, // Not given
                                    // precipitationType: "", // Not given
                                    // snowfallAmount: 0, // Not given
                                    // temperatureMax: 0, // Not given
                                    // temperatureMin: 0, // Not given
                                    // visibility 用一整天的数据代替
                                    // visibilityMax: 0, // Not given
                                    // visibilityMin: 0, // Not given
                                    windDirection: Number.parseInt(daily?.wind360Day, 10),
                                    // windGustSpeedMax: 0, // Not given
                                    windSpeed: Number.parseFloat(daily?.windSpeedDay),
                                    // windSpeedMax: 0, // Not given
                                },
                                overnightForecast: {
                                    forecastStart: timeStamp + 19 * 3600, // 19 hours
                                    forecastEnd: timeStamp + 19 * 3600 + 12 * 3600, // 19 + 12 hours
                                    // cloudCover: 0, // Not given
                                    // cloudCoverHighAltPct: 0, // Not given
                                    // cloudCoverLowAltPct: 0, // Not given
                                    // cloudCoverMidAltPct: 0, // Not given
                                    ...Weather.ConvertWeatherCodeField(daily?.textNight, this.version, this.format),
                                    // humidity 用一整天的数据代替
                                    // humidityMax: daily?.humidity, // Not Accurate
                                    // humidityMin: daily?.humidity, // Not Accurate
                                    // The daily total cannot be reused as an overnight-only accumulated amount.
                                    // precipitationAmountByType: [], // Not given
                                    // precipitationChance: 0, // Not given
                                    // precipitationType: "", // Not given
                                    // snowfallAmount: 0, // Not given
                                    // temperatureMax: 0, // Not given
                                    // temperatureMin: 0, // Not given
                                    // visibility 用一整天的数据代替
                                    // visibilityMax: 0, // Not given
                                    // visibilityMin: 0, // Not given
                                    windDirection: Number.parseInt(daily?.wind360Night, 10),
                                    // windGustSpeedMax: 0, // Not given
                                    windSpeed: Number.parseFloat(daily?.windSpeedNight),
                                    // windSpeedMax: 0, // Not given
                                },
                            };
                        }),
                    };
                    break;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`Daily: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(forecastDaily, null, 2)}`);
            Console.info("✅ Daily");
        }
        return forecastDaily;
    }

    async #HistoricalAir(locationID = new Number(), date = time("yyyyMMdd", Date.now() - 24 * 60 * 60 * 1000)) {
        Console.info("☑️ HistoricalAir", `locationID: ${locationID}`, `date: ${date}`);
        const request = {
            url: `${this.endpoint}/v7/historical/air?location=${locationID}&date=${date}`,
            headers: this.headers,
        };
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.code) {
                case "200": {
                    return body;
                }
                case "204":
                case "400":
                case "401":
                case "402":
                case "403":
                case "404":
                case "429":
                case "500":
                case undefined:
                    throw Error(body?.code);
            }
        } catch (error) {
            Console.error(`HistoricalAir: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ HistoricalAir");
        }
        return {};
    }

    #CreateWeatherAlerts(body) {
        Console.info("☑️ CreateWeatherAlerts");
        const convertedAlerts = (Array.isArray(body?.alerts) ? body.alerts : []).map(alert => this.#CreateWeatherAlert(alert)).filter(Boolean);
        Console.info("✅ CreateWeatherAlerts");
        return {
            alerts: convertedAlerts,
            areaName: convertedAlerts.find(alert => alert?.areaName)?.areaName ?? "",
            source: convertedAlerts.find(alert => alert?.source)?.source || (Array.isArray(body?.metadata?.attributions) ? body.metadata.attributions : []).find(item => item && !/延迟|过时|disclaimer|delayed|outdated/i.test(item)) || "国家预警信息发布中心",
        };
    }

    /**
     * 将单条 QWeather 预警转成 Apple alertDetails JSON 的中间记录。
     * Convert one QWeather alert item to the intermediate record used by Apple alertDetails JSON.
     * @param {any} alert QWeather alerts[] 项；senderName 为签发者，areaName 为受影响区域，onsetTime 为事件开始时间，eventType.name 为本地化事件名，eventType.code 用于分类和 token。
     * QWeather alerts[] item; senderName is the issuer, areaName is the affected area, onsetTime is the event onset, eventType.name is the localized event name, and eventType.code supplies the category and token.
     * @returns {object | undefined} 标准化后的预警记录 / Normalized alert record.
     */
    #CreateWeatherAlert(alert) {
        const issuedTime = this.#DateISOString(alert?.issuedTime || alert?.effectiveTime);
        if (!issuedTime) return undefined;
        const effectiveTime = this.#DateISOString(alert?.effectiveTime) || issuedTime;
        const expireTime = this.#DateISOString(alert?.expiresTime || alert?.expireTime);
        const eventOnsetTime = this.#DateISOString(alert?.eventOnsetTime || alert?.onsetTime || alert?.effectiveTime) || effectiveTime;
        const eventEndTime = this.#DateISOString(alert?.eventEndTime || alert?.endTime || alert?.expiresTime || alert?.expireTime);
        const source = String(alert?.senderName ?? "").trim();
        const areaId = String(alert?.areaId ?? alert?.areaCode ?? "").trim();
        const areaName = String(alert?.areaName ?? "").trim();
        const token = String(alert?.token ?? alert?.eventType?.code ?? alert?.icon ?? "").trim();
        const eventCode = Number(alert?.eventType?.code);
        const eventName = String(alert?.eventType?.name ?? "").trim();
        return {
            ...(areaId ? { areaId } : {}),
            ...(areaName ? { areaName } : {}),
            certainty: alert?.certainty ?? "unknown",
            description: String(alert?.headline ?? "").trim(),
            effectiveTime,
            ...(eventEndTime ? { eventEndTime } : {}),
            eventOnsetTime,
            ...(expireTime ? { expireTime } : {}),
            guidelines: this.#SplitWeatherAlertGuidelines(alert?.instruction ?? alert?.instructions),
            identifier: alert?.id,
            ...(alert?.importance ? { importance: alert.importance } : {}),
            issuedTime,
            ...(eventName ? { eventName } : {}),
            message: (String(alert?.description ?? "").trim() || String(alert?.headline ?? "").trim()).replace(/^\p{Ll}/u, character => character.toUpperCase()),
            phenomenon: (this.#Config.WeatherAlert.EventCategories.find(({ codes }) => codes.some(([start, end]) => eventCode >= start && eventCode <= end))?.category ?? eventName) || "Other",
            responses: Array.isArray(alert?.responseTypes) ? alert.responseTypes.map(response => String(response ?? "").trim()).filter(Boolean) : [],
            reportedAt: issuedTime,
            ...(alert?.significance ? { significance: alert.significance } : {}),
            ...(source ? { source } : {}),
            severity: alert?.severity ?? "unknown",
            standard: "",
            ...(token ? { token } : {}),
            urgency: alert?.urgency ?? "unknown",
        };
    }

    #Metadata(attributionUrl = `https://www.qweather.com/`, sourceType = "MODELED", temporarilyUnavailable = false) {
        const timeStamp = Date.now() / 1000;
        return {
            longitude: this.longitude,
            providerName: "和风天气",
            providerLogo: providerNameToLogo("和风天气", this.version),
            reportedTime: timeStamp,
            latitude: this.latitude,
            expireTime: timeStamp + 60 * 60,
            attributionUrl,
            temporarilyUnavailable,
            readTime: timeStamp,
            sourceType,
        };
    }

    /**
     * 创建 WeatherKit 格式污染物对象（airquality/v1/current 数据源）。
     * @link https://dev.qweather.com/docs/airquality/
     * @param {Array<{
     *   code: string,
     *   concentration: { value: number, unit: string },
     *   subIndexes?: Array<{ code: string, aqi: number }>
     * }>} pollutantsObj - 原始污染物数组。
     * @param {string} [scaleCode] - 目标指数口径 code（如 cn-mee / us-epa）。
     * @returns {Array<{
     *   pollutantType: string,
     *   amount: number,
     *   units: string,
     *   index?: number
     * }>} 转换后的污染物数组。
     */
    #CreatePollutants(pollutantsObj, scaleCode) {
        Console.info("☑️ CreatePollutants");
        Console.debug(`pollutantsObj: ${JSON.stringify(pollutantsObj)}`);

        // TODO: what is ppmC? https://dev.qweather.com/docs/resource/air-info/#pollutants
        const pollutants = pollutantsObj
            .filter(pollutant => pollutant.concentration.unit !== "ppmC")
            .map(({ code, concentration, subIndexes = [] }) => {
                const { value, unit } = concentration;
                const pollutantType = this.#Config.Pollutants[code];
                const indexObj = subIndexes.find(subIndex => subIndex.code === scaleCode);
                if (scaleCode && !indexObj) Console.warn("CreatePollutants", `No index for ${pollutantType} was found for required scale`);

                const friendlyUnits = AirQuality.Config.Units.Friendly;
                const { ugm3, mgm3, ppb, ppm } = AirQuality.Config.Units.WeatherKit;
                switch (unit) {
                    case friendlyUnits.MILLIGRAMS_PER_CUBIC_METER:
                        return { pollutantType, amount: AirQuality.ConvertUnit(value, mgm3, ugm3), units: ugm3, index: scaleCode ? (indexObj?.aqi ?? -1) : undefined };
                    case friendlyUnits.PARTS_PER_MILLION:
                        return { pollutantType, amount: AirQuality.ConvertUnit(value, ppm, ppb), units: ppb, index: scaleCode ? (indexObj?.aqi ?? -1) : undefined };
                    default:
                        return { pollutantType, amount: value, units: this.#Config.Units[unit], index: scaleCode ? (indexObj?.aqi ?? -1) : undefined };
                }
            });

        Console.info("✅ CreatePollutants");
        return pollutants;
    }

    /**
     * 创建 WeatherKit 格式污染物对象（v7/air/now 与 historical/air 数据源）。
     * @link https://dev.qweather.com/docs/resource/unit/
     * @param {Object} pollutantsObj - v7 接口返回的污染物键值对象。
     * @returns {Array<{amount: number, pollutantType: string, units: string}>} 转换后的污染物数组。
     */
    #CreatePollutantsV7(pollutantsObj) {
        Console.info("☑️ CreatePollutantsV7");
        Console.debug(`pollutantsObj: ${JSON.stringify(pollutantsObj)}`);

        const { mgm3, ugm3 } = AirQuality.Config.Units.WeatherKit;
        const pollutants = Object.entries(pollutantsObj)
            .map(([name, amount]) => {
                const parsedAmount = Number.parseFloat(amount);
                switch (name) {
                    case "co":
                        return {
                            amount: AirQuality.ConvertUnit(parsedAmount ?? -1, mgm3, ugm3),
                            pollutantType: this.#Config.Pollutants[name],
                            units: ugm3,
                        };
                    case "no":
                    case "no2":
                    case "so2":
                    case "o3":
                    case "nox":
                    case "pm25":
                    case "pm10":
                        return {
                            amount: parsedAmount ?? -1,
                            pollutantType: this.#Config.Pollutants[name],
                            units: ugm3,
                        };
                    default:
                        return null;
                }
            })
            .filter(Boolean);

        Console.info("✅ CreatePollutantsV7");
        return pollutants;
    }

    async CurrentAirQuality(forcePrimaryPollutant = true) {
        // 判断可用性：当前数据源不支持这个国家/地区
        if (!this.#Config.Availability.AirQuality.includes(this.country)) {
            Console.warn("CurrentAirQuality", `Unsupported country: ${this.country}`);
            return {
                metadata: this.#Metadata(`https://www.qweather.com/air/a/${this.latitude},${this.longitude}?from=AppleWeatherService`, undefined, true),
                pollutants: [],
                previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
            };
        }

        const findSupportedIndex = indexes => {
            Console.info("☑️ findSupportedIndex");

            const supportedCodes = ["cn-mee", "cn-mee-1h", "eu-eea", "us-epa", "us-epa-nc"];
            for (const index of indexes) {
                if (supportedCodes.includes(index.code)) {
                    Console.info("✅ indexCodeToScale", `index.code: ${index.code}`);
                    return index;
                }
            }

            return {};
        };

        const indexCodeToScale = code => {
            Console.info("☑️ indexCodeToScale", `code: ${code}`);

            const { HJ6332012, EPA_NowCast, EU_EAQI } = AirQuality.Config.Scales;
            switch (code) {
                // We don't need calcualtion so they are same
                case "cn-mee":
                case "cn-mee-1h":
                    Console.info("✅ indexCodeToScale", "HJ6332012");
                    return HJ6332012;
                case "us-epa":
                case "us-epa-nc":
                    Console.info("✅ indexCodeToScale", "EPA_NowCast");
                    return EPA_NowCast;
                case "eu-eea":
                    Console.info("✅ indexCodeToScale", "EU_EAQI");
                    return EU_EAQI;
                default:
                    Console.error("indexCodeToScale", "不支持的code");
                    return {};
            }
        };

        Console.info("☑️ CurrentAirQuality");
        const airQualityCurrent = await this.#AirQualityCurrent();
        if (!Array.isArray(airQualityCurrent.pollutants)) {
            Console.error("AirQuality", "Failed to get current air quality data.");
            return {
                metadata: this.#Metadata(
                    // TODO: &lang=zh
                    `https://www.qweather.com/air/a/${this.latitude},${this.longitude}?from=AppleWeatherService`,
                    undefined,
                    true,
                ),
                pollutants: [],
                previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
            };
        }

        const supportedIndex = findSupportedIndex(airQualityCurrent.indexes);
        const scale = indexCodeToScale(supportedIndex?.code);

        const particularAirQuality = {
            metadata: this.#Metadata(
                // TODO: &lang=zh
                `https://www.qweather.com/air/a/${this.latitude},${this.longitude}?from=AppleWeatherService`,
            ),
            pollutants: this.#CreatePollutants(airQualityCurrent.pollutants, supportedIndex?.code),
            previousDayComparison: AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
        };

        if (!supportedIndex?.code || !scale?.categories) {
            Console.error("AirQuality", "No supported index found", `airQualityCurrent.indexes[].code = ${JSON.stringify(airQualityCurrent.indexes?.map(({ code }) => code))}`);
            return {
                ...particularAirQuality,
                index: -1,
                isSignificant: false,
                categoryIndex: -1,
                primaryPollutant: "NOT_AVAILABLE",
                scale: AirQuality.ToWeatherKitScale(AirQuality.Config.Scales.HJ6332012.weatherKitScale),
            };
        }

        const index = Number(supportedIndex.aqi);
        const suppliedCategoryIndex = Number.parseInt(supportedIndex.level, 10);
        // QWeather 允许 level 为 null；此时按同一 scale 的区间回算，避免 NaN 编码成无效等级 0。
        const categoryIndex = Number.isFinite(suppliedCategoryIndex) && suppliedCategoryIndex > 0 ? suppliedCategoryIndex : AirQuality.CategoryIndex(index, scale.categories);
        const apiPrimaryPollutant = this.#Config.Pollutants[supportedIndex.primaryPollutant?.code] || "NOT_AVAILABLE";
        Console.debug(`apiPrimaryPollutant: ${apiPrimaryPollutant}`);

        if (!forcePrimaryPollutant && apiPrimaryPollutant === "NOT_AVAILABLE") {
            Console.info("CurrentAirQuality", "Max index of pollutants is <= 50, primaryPollutant will be NOT_AVAILABLE.");
        }

        const airQuality = {
            metadata: this.#Metadata(
                // TODO: &lang=zh
                `https://www.qweather.com/air/a/${this.latitude},${this.longitude}?from=AppleWeatherService`,
            ),
            categoryIndex,
            index,
            isSignificant: categoryIndex >= scale.categories.significantIndex,
            ...particularAirQuality,
            primaryPollutant: apiPrimaryPollutant,
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };

        if (airQuality.primaryPollutant === "NOT_AVAILABLE") {
            const calculatedPrimaryPollutant = AirQuality.PrimaryPollutant(particularAirQuality.pollutants, scale.categories);
            const isNotAvailable = !forcePrimaryPollutant && calculatedPrimaryPollutant.index <= 50;
            if (isNotAvailable) {
                Console.info("CurrentAirQuality", `Max index of pollutants ${calculatedPrimaryPollutant.pollutantType} = ${calculatedPrimaryPollutant.index} is <= 50, primaryPollutant will be set to NOT_AVAILABLE.`);
            }
            if (!isNotAvailable) airQuality.primaryPollutant = calculatedPrimaryPollutant.pollutantType;
        }

        Console.info("✅ CurrentAirQuality");
        return airQuality;
    }

    async YesterdayAirQuality(locationInfo) {
        Console.info("☑️ YesterdayAirQuality", `locationInfo ${JSON.stringify(locationInfo)}`);
        const failedAirQuality = {
            metadata: this.#Metadata(undefined, undefined, true),
            categoryIndex: -1,
            pollutants: [],
        };

        // 判断可用性：当前数据源不支持这个国家/地区
        if (!this.#Config.Availability.AirQuality.includes(this.country)) {
            Console.warn("YesterdayAirQuality", `Unsupported country: ${this.country}`);
            return failedAirQuality;
        }

        // Some locationID at Hong Kong and Macau with length 9 is supported
        if (!locationInfo || locationInfo.iso === "TW" || locationInfo.id.length !== 9) {
            Console.error("YesterdayAirQuality", "Unsupported location");
            return failedAirQuality;
        }

        const historicalAir = await this.#HistoricalAir(locationInfo.id);
        if (!historicalAir.airHourly) {
            Console.error("YesterdayAirQuality", `Failed to get HistoricalAir(${locationInfo.id})`);
            return failedAirQuality;
        }

        const hour = new Date().getHours();
        const categoryIndex = Number.parseInt(historicalAir.airHourly[hour].level, 10);
        const index = Number.parseInt(historicalAir.airHourly[hour].aqi, 10);
        const pollutants = this.#CreatePollutantsV7(historicalAir.airHourly[hour]);
        Console.debug(`hour: ${hour}`, `index: ${index}`);

        Console.info("✅ YesterdayAirQuality", `pollutants: ${JSON.stringify(pollutants)}`, `categoryIndex: ${categoryIndex}`);
        return {
            metadata: this.#Metadata(historicalAir.fxLink),
            categoryIndex,
            index,
            pollutants,
            primaryPollutant: this.#Config.Pollutants[historicalAir.airHourly[hour].primary] || "NOT_AVAILABLE",
            scale: AirQuality.ToWeatherKitScale(AirQuality.Config.Scales.HJ6332012.weatherKitScale),
        };
    }

    #ConvertTimeStamp(fxDate, time) {
        const dateTime = `${fxDate}T${time}:00+08:00`;
        return (new Date(dateTime).getTime() / 1000) | 0;
    }

    #DateISOString(value) {
        if (!value) return "";
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? "" : date.toISOString();
    }

    #SplitWeatherAlertGuidelines(instruction) {
        return String(instruction ?? "")
            .split(/\r?\n/)
            .map(line => line.replace(/^\s*\d+[.、]\s*/, "").trim())
            .filter(Boolean);
    }

    /**
     * 解码 QWeather 灾害预警页面中的 HTML 文本。
     * Decode HTML text from a QWeather severe-weather page.
     * @param {string} value HTML 文本 / HTML text.
     * @returns {string} 纯文本 / Plain text.
     */
    static #DecodeWeatherAlertPageHTML(value) {
        const normalized = String(value ?? "")
            .replace(/<br\s*\/?\s*>/gi, "\n")
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;|&#160;/gi, " ")
            .replace(/&apos;/gi, "&#39;")
            .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
            .replace(/&#x([0-9a-f]+);/gi, (_, number) => String.fromCodePoint(Number.parseInt(number, 16)));
        return Lodash.unescape(normalized)
            .replace(/\r/g, "")
            .replace(/[ \t]+\n/g, "\n")
            .replace(/\n[ \t]+/g, "\n")
            .replace(/[ \t]{2,}/g, " ")
            .replace(/\n{3,}/g, "\n\n")
            .trim();
    }

    static #FirstWeatherAlertPageMatch(source, pattern, fallback = "") {
        const match = source.match(pattern);
        return match ? QWeather.#DecodeWeatherAlertPageHTML(match[1]) : fallback;
    }

    static #ParseWeatherAlertPageHeadline(description) {
        const title = String(description ?? "").trim();
        const chinese = title.match(/^(.+?)发布\s*[:：]?\s*(.+)$/);
        if (chinese?.[1] && chinese?.[2]) return { eventName: chinese[2].trim(), source: chinese[1].trim() };

        const cap = title.match(/^(.+?)\s+issued\b[\s\S]*\s+by\s+(.+)$/i);
        if (cap?.[1] && cap?.[2]) return { eventName: cap[1].trim(), source: cap[2].trim() };

        const issued = title.match(/^(.+?)\s+issued\b\s*[:：]?\s*(.+)$/i);
        if (issued?.[1] && issued?.[2]) {
            const context = issued[2].trim();
            const capContext = /^(?:for\b|\d{1,2}[/:.-]|\p{L}+\s+(?:\d{1,2}\b|at\b|until\b))/iu.test(context);
            return capContext ? { eventName: issued[1].trim(), source: "" } : { eventName: context, source: issued[1].trim() };
        }

        const issues = title.match(/^(.+?)\s+issues?\b\s*[:：]?\s*(.+)$/i);
        if (issues?.[1] && issues?.[2]) return { eventName: issues[2].trim(), source: issues[1].trim() };
        return { eventName: title, source: "" };
    }
}

class WAQI {
    constructor(parameters, token) {
        this.Name = "WAQI";
        this.Version = "1.4.3";
        Console.log(`🟧 ${this.Name} v${this.Version}`);
        this.headers = { Accept: "application/json" };
        this.token = token;
        this.version = parameters.version;
        this.language = parameters.language;
        this.latitude = parameters.latitude;
        this.longitude = parameters.longitude;
        this.country = parameters.country;
    }

    #Configs = {
        Pollutants: {
            co: "CO",
            no: "NO",
            no2: "NO2",
            so2: "SO2",
            o3: "OZONE",
            nox: "NOX",
            pm25: "PM2_5",
            pm10: "PM10",
            other: "NOT_AVAILABLE",
        },
    };

    /**
     * WAQI 只返回指数，不返回 WeatherKit 所需的分级与带版本 scale。
     * 在数据源边界一次性补齐，避免不同 WAQI 接口各自生成不一致的空气质量对象。
     */
    #NormalizeAirQuality(index, primaryPollutant = "NOT_AVAILABLE") {
        const scale = AirQuality.Config.Scales.WAQI_InstantCast_US;
        const numericIndex = Number.parseInt(index, 10);
        const categoryIndex = AirQuality.CategoryIndex(numericIndex, scale.categories);
        return {
            categoryIndex,
            index: numericIndex,
            isSignificant: categoryIndex >= scale.categories.significantIndex,
            primaryPollutant,
            scale: AirQuality.ToWeatherKitScale(scale.weatherKitScale),
        };
    }

    async Nearest(mapqVersion = "mapq") {
        Console.info("☑️ Nearest", `mapqVersion: ${mapqVersion}`);
        const request = {
            url: `https://api.waqi.info/${mapqVersion}/nearest?n=1&geo=1/${this.latitude}/${this.longitude}`,
            //"url": `https://mapq.waqi.info/${mapqVersion}/nearest/station/${stationId}?n=1`,
            headers: this.headers,
        };
        let airQuality;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (mapqVersion) {
                case "mapq":
                    switch (body?.status) {
                        default:
                        case undefined: {
                            const timeStamp = (Date.now() / 1000) | 0;
                            airQuality = {
                                metadata: {
                                    attributionUrl: request.url,
                                    expireTime: timeStamp + 60 * 60,
                                    language: `${this.language}-${this.country}`,
                                    latitude: body?.d?.[0]?.geo?.[0],
                                    longitude: body?.d?.[0]?.geo?.[1],
                                    providerLogo: providerNameToLogo("WAQI", this.version),
                                    providerName: `World Air Quality Index Project\n监测站：${body?.d?.[0]?.nna}`,
                                    readTime: timeStamp,
                                    reportedTime: body?.d?.[0]?.t,
                                    temporarilyUnavailable: false,
                                    sourceType: "STATION",
                                    stationId: Number.parseInt(body?.d?.[0]?.x, 10),
                                    stationKey: body?.d?.[0]?.k,
                                },
                                ...this.#NormalizeAirQuality(body?.d?.[0]?.v, this.#Configs.Pollutants[body?.d?.[0]?.pol] || "NOT_AVAILABLE"),
                                //"previousDayComparison": "UNKNOWN",
                            };
                            break;
                        }
                        case "error":
                            throw JSON.stringify({ status: body?.status, reason: body?.message });
                    }
                    break;
                case "mapq2":
                    switch (body?.status) {
                        case "ok": {
                            const timeStamp = (Date.now() / 1000) | 0;
                            airQuality = {
                                metadata: {
                                    attributionUrl: request.url,
                                    language: `${this.language}-${this.country}`,
                                    latitude: body?.data?.stations?.[0]?.geo?.[0],
                                    longitude: body?.data?.stations?.[0]?.geo?.[1],
                                    expireTime: timeStamp + 60 * 60,
                                    providerLogo: providerNameToLogo("WAQI", this.version),
                                    providerName: `World Air Quality Index Project\n监测站：${body?.data?.stations?.[0]?.name}`,
                                    readTime: timeStamp,
                                    reportedTime: (new Date(body?.data?.stations?.[0]?.utime).getTime() / 1000) | 0,
                                    temporarilyUnavailable: false,
                                    sourceType: "STATION",
                                    stationId: Number.parseInt(body?.data?.stations?.[0]?.idx, 10),
                                },
                                ...this.#NormalizeAirQuality(body?.data?.stations?.[0]?.aqi),
                                //"previousDayComparison": "UNKNOWN",
                            };
                            break;
                        }
                        case "error":
                        case undefined:
                            throw JSON.stringify({ status: body?.status, reason: body?.reason });
                    }
                    break;
                default:
                    break;
            }
        } catch (error) {
            Console.error(`Nearest: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ Nearest");
        }
        return airQuality;
    }

    async Token(stationId = Number()) {
        Console.info("☑️ Token", `stationId: ${stationId}`);
        const request = {
            url: `https://api.waqi.info/api/token/${stationId}`,
            headers: this.headers,
        };
        let token;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "error":
                    throw JSON.stringify({ status: body?.status, reason: body?.data });
                default:
                    switch (body?.rxs?.status) {
                        case "ok":
                            switch (body?.rxs?.obs?.[0]?.status) {
                                case "ok":
                                    token = body?.rxs?.obs?.[0]?.msg?.token;
                                    //uid = body?.rxs?.obs?.[0]?.uid;
                                    break;
                                case "error":
                                    throw JSON.stringify({ status: body?.rxs?.obs?.[0]?.status, reason: body?.rxs?.obs?.[0]?.msg });
                            }
                            break;
                        case "error":
                        case undefined:
                            throw JSON.stringify({ status: body?.rxs?.status, reason: body?.rxs });
                    }
                    break;
            }
        } catch (error) {
            Console.error(`Token: ${error}`);
        } finally {
            //Console.debug(`token: ${token}`);
            Console.info("✅ Token");
        }
        return token;
    }

    async AQI(stationId = Number(), token = this.token) {
        Console.info("☑️ AQI", `stationId: ${stationId}`, `token: ${token}`);
        const request = {
            url: `https://api.waqi.info/api/feed/@${stationId}/aqi.json`,
            headers: this.headers,
            body: `token=${token}&id=${stationId}`,
        };
        let airQuality;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "error":
                    throw JSON.stringify({ status: body?.status, reason: body?.data });
                default:
                case undefined:
                    switch (body?.rxs?.status) {
                        case "ok":
                            switch (body?.rxs?.obs?.[0]?.status) {
                                case "ok": {
                                    const timeStamp = (Date.now() / 1000) | 0;
                                    airQuality = {
                                        metadata: {
                                            attributionUrl: body?.rxs?.obs?.[0]?.msg?.city?.url,
                                            expireTime: timeStamp + 60 * 60,
                                            language: `${this.language}-${this.country}`,
                                            latitude: body?.rxs?.obs?.[0]?.msg?.city?.geo?.[0],
                                            longitude: body?.rxs?.obs?.[0]?.msg?.city?.geo?.[1],
                                            providerLogo: providerNameToLogo("WAQI", this.version),
                                            providerName: `World Air Quality Index Project\n监测站：${body?.rxs?.obs?.[0]?.msg?.city?.name}`,
                                            readTime: timeStamp,
                                            reportedTime: body?.rxs?.obs?.[0]?.msg?.time?.v,
                                            temporarilyUnavailable: false,
                                            sourceType: "STATION",
                                            stationId: stationId,
                                        },
                                        ...this.#NormalizeAirQuality(body?.rxs?.obs?.[0]?.msg?.aqi, this.#Configs.Pollutants[body?.rxs?.obs?.[0]?.msg?.dominentpol] || "NOT_AVAILABLE"),
                                        //"previousDayComparison": "UNKNOWN",
                                    };
                                    break;
                                }
                                case "error":
                                case undefined:
                                    throw JSON.stringify({ status: body?.rxs?.[0]?.status, reason: body?.rxs?.obs?.[0]?.msg });
                            }
                            break;
                        case "error":
                        case undefined:
                            throw JSON.stringify({ status: body?.rxs?.status, reason: body?.rxs });
                    }
                    break;
            }
        } catch (error) {
            Console.error(`AQI: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ AQI");
        }
        return airQuality;
    }

    async AQI2(stationId = Number(), token = this.token) {
        Console.info("☑️ AQI2", `stationId: ${stationId}`);
        const request = {
            url: `https://api2.waqi.info/feed/geo:${this.latitude};${this.longitude}/?token=${token}`,
            headers: this.headers,
        };
        if (stationId) request.url = `https://api2.waqi.info/feed/@${stationId}/?token=${token}`;
        let airQuality;
        try {
            const body = await fetch(request).then(response => JSON.parse(response?.body ?? "{}"));
            switch (body?.status) {
                case "ok": {
                    const timeStamp = (Date.now() / 1000) | 0;
                    airQuality = {
                        metadata: {
                            attributionUrl: body?.data?.city?.url,
                            expireTime: timeStamp + 60 * 60,
                            language: `${this.language}-${this.country}`,
                            latitude: body?.data?.city?.geo?.[0],
                            longitude: body?.data?.city?.geo?.[1],
                            providerLogo: providerNameToLogo("WAQI", this.version),
                            providerName: `World Air Quality Index Project\n监测站：${body?.data?.city?.name}`,
                            readTime: timeStamp,
                            reportedTime: body?.data?.time?.v,
                            temporarilyUnavailable: false,
                            sourceType: "STATION",
                            stationId: stationId || Number.parseInt(body?.data?.idx, 10),
                        },
                        ...this.#NormalizeAirQuality(body?.data?.aqi, this.#Configs.Pollutants[body?.data?.dominentpol] || "NOT_AVAILABLE"),
                        //"previousDayComparison": "UNKNOWN",
                    };
                    break;
                }
                case "error":
                case undefined:
                    throw JSON.stringify({ status: body?.status, reason: body?.data });
            }
        } catch (error) {
            Console.error(`AQI2: ${error}`);
        } finally {
            //Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
            Console.info("✅ AQI2");
        }
        return airQuality;
    }
}

/**
 * 从来源页面提取的预警记录。
 * Alert record extracted from a source page.
 * @typedef {{
 *     areaId?: string,
 *     areaName?: string,
 *     certainty?: string,
 *     description: string,
 *     effectiveTime?: string,
 *     eventEndTime?: string,
 *     eventOnsetTime?: string,
 *     expireTime?: string,
 *     guidelines: string[],
 *     identifier?: string,
 *     importance?: string,
 *     issuedTime: string,
 *     message: string,
 *     eventName?: string,
 *     phenomenon?: string,
 *     responses?: string[],
 *     reportedAt: string,
 *     significance?: string,
 *     source?: string,
 *     severity: "unknown" | "extreme" | "severe" | "moderate" | "minor",
 *     standard: string,
 *     token?: string,
 *     urgency?: string,
 * }} ExtractedWeatherAlert
 */

/**
 * 从来源页面提取的预警集合。
 * Alert collection extracted from a source page.
 * @typedef {{
 *     alerts: ExtractedWeatherAlert[],
 *     areaName: string,
 *     source: string,
 * }} ExtractedWeatherAlerts
 */

/**
 * WeatherAlert 构造上下文。
 * WeatherAlert construction context.
 * @typedef {{
 *     attributionUrl: URL | string,
 *     countryCode?: string,
 *     eventSource?: string,
 *     identifier: string,
 *     language: string,
 * }} WeatherAlertContext
 */

/**
 * WeatherKit REST WeatherAlert。
 * WeatherKit REST WeatherAlert.
 * @typedef {{
 *     areaId?: string,
 *     areaName?: string,
 *     attributionURL: string,
 *     certainty: string,
 *     countryCode: string,
 *     description: string,
 *     detailsUrl: string,
 *     effectiveTime: string,
 *     eventEndTime?: string,
 *     eventOnsetTime?: string,
 *     eventSource: string,
 *     expireTime: string,
 *     id: string,
 *     importance?: string,
 *     issuedTime: string,
 *     reportedAt: string,
 *     messages: Array<{language: string, text: string}>,
 *     name: "WeatherAlert",
 *     precedence: number,
 *     phenomenon?: string,
 *     responses: string[],
 *     significance?: string,
 *     severity: string,
 *     source: string,
 *     token?: string,
 *     urgency: string,
 * }} WeatherAlert
 */

/**
 * WeatherKit REST WeatherAlert 集合转换器。
 * WeatherKit REST WeatherAlert collection converter.
 */
class WeatherAlerts {
    /**
     * 将新的来源预警数组合并到原始 Apple 预警数组。
     * Merge new source alerts into the original Apple alert array.
     * 来源完整标题优先；其他字段只补空值 / unknown，不改 url，也不新增 alert。
     * Prefer the complete provider title; only fill empty / unknown values for other fields without changing URLs or adding alerts.
     * @param {array} to - 原始 Apple 预警数组
     * @param {array} from - 新的来源预警数组
     * @returns {array} 原始 Apple 预警数组
     */
    static mergeAlerts(to = [], from = []) {
        if (!Array.isArray(to) || !Array.isArray(from)) return to;
        if (!to.length || !from.length) return to;
        WeatherAlerts.#LogMergeAlertsStart(to, from);
        const usedSourceAlertIndexes = new Set();
        for (let appleAlertIndex = 0; appleAlertIndex < to.length; appleAlertIndex++) {
            const appleAlert = to[appleAlertIndex];
            const sourceAlertIndex = WeatherAlerts.#FindSourceAlert(appleAlert, from, usedSourceAlertIndexes, appleAlertIndex);
            WeatherAlerts.#LogMergeAlertMatch(appleAlert, from, usedSourceAlertIndexes, appleAlertIndex, sourceAlertIndex);
            if (!appleAlert || sourceAlertIndex < 0 || !from[sourceAlertIndex]) {
                WeatherAlerts.#LogMergeAlertSkip(appleAlertIndex);
                continue;
            }
            usedSourceAlertIndexes.add(sourceAlertIndex);
            WeatherAlerts.#FillAlert(appleAlert, from[sourceAlertIndex], appleAlertIndex, sourceAlertIndex);
        }

        return to;
    }

    static #FillAlert(appleAlert, sourceAlert, appleAlertIndex, sourceAlertIndex) {
        let before;
        if (WeatherAlerts.#IsDebug()) before = WeatherAlerts.#WeatherAlertDebugSnapshot(appleAlert, appleAlertIndex);
        const sourceExpireTime = sourceAlert.expireTime === "9999-12-31T23:59:59Z" ? undefined : sourceAlert.expireTime;
        WeatherAlerts.#FillText(appleAlert, "areaId", sourceAlert.areaId);
        WeatherAlerts.#FillText(appleAlert, "areaName", sourceAlert.areaName);
        WeatherAlerts.#FillTime(appleAlert, "effectiveTime", sourceAlert.effectiveTime ?? sourceAlert.issuedTime);
        WeatherAlerts.#FillTime(appleAlert, "eventOnsetTime", sourceAlert.eventOnsetTime ?? sourceAlert.effectiveTime ?? sourceAlert.issuedTime ?? appleAlert.effectiveTime ?? appleAlert.issuedTime);
        WeatherAlerts.#FillTime(appleAlert, "eventEndTime", sourceAlert.eventEndTime ?? sourceExpireTime ?? appleAlert.expireTime);
        WeatherAlerts.#FillTime(appleAlert, "expireTime", sourceExpireTime ?? sourceAlert.eventEndTime);
        WeatherAlerts.#FillTime(appleAlert, "issuedTime", sourceAlert.issuedTime ?? sourceAlert.effectiveTime);
        WeatherAlerts.#FillDescription(appleAlert, sourceAlert);
        WeatherAlerts.#FillText(appleAlert, "source", sourceAlert.source);
        WeatherAlerts.#FillEnum(appleAlert, "phenomenon", sourceAlert.phenomenon);
        WeatherAlerts.#FillText(appleAlert, "token", sourceAlert.token);
        WeatherAlerts.#FillResponses(appleAlert, sourceAlert);
        WeatherAlerts.#FillFlatBufferEnum(appleAlert, "severity", sourceAlert.severity, ["UNKNOWN"]);
        WeatherAlerts.#FillFlatBufferEnum(appleAlert, "certainty", sourceAlert.certainty);
        WeatherAlerts.#FillFlatBufferEnum(appleAlert, "importance", sourceAlert.importance || WeatherAlerts.#ImportanceFromSeverity(sourceAlert.severity));
        WeatherAlerts.#FillFlatBufferEnum(appleAlert, "significance", sourceAlert.significance);
        WeatherAlerts.#FillFlatBufferEnum(appleAlert, "urgency", sourceAlert.urgency);
        if (before) WeatherAlerts.#LogMergeAlertPatch(before, appleAlert, appleAlertIndex, sourceAlertIndex);
    }

    static #ToUnixSeconds(value) {
        if (value == null || value === "") return undefined;
        if (typeof value === "number") return value;
        const time = new Date(value).getTime();
        return Number.isNaN(time) ? undefined : Math.trunc(time / 1000);
    }

    static #FillText(appleAlert, key, sourceValue) {
        if (String(appleAlert?.[key] ?? "").trim()) return;
        const value = String(sourceValue ?? "").trim();
        if (value) appleAlert[key] = value;
    }

    static #FillDescription(appleAlert, sourceAlert) {
        const sourceTitle = String(sourceAlert?.description ?? "").trim();
        const value = WeatherAlerts.#NormalizeWeatherAlertTitle(sourceAlert?.description, sourceAlert?.eventName);
        if (!value) return;
        const current = String(appleAlert?.description ?? "").trim();
        if (sourceTitle || !current || current.toLowerCase() === "other" || current.toLowerCase() === "unknown") appleAlert.description = value;
    }

    static #FillEnum(appleAlert, key, sourceValue, fallbackValues = ["unknown", "Other"]) {
        const current = String(appleAlert?.[key] ?? "").trim();
        const currentFallback = fallbackValues.some(value => current.toLowerCase() === String(value).toLowerCase());
        if (current && !currentFallback) return;
        const value = String(sourceValue ?? "").trim();
        if (value) appleAlert[key] = value;
    }

    static #FillFlatBufferEnum(appleAlert, key, sourceValue, fallbackValues = ["UNKNOWN"]) {
        const value = WeatherAlerts.#FlatBufferWeatherAlertEnum(key, sourceValue);
        if (value) WeatherAlerts.#FillEnum(appleAlert, key, value, fallbackValues);
    }

    static #FillTime(appleAlert, key, sourceValue) {
        if (appleAlert?.[key]) return;
        const value = WeatherAlerts.#ToUnixSeconds(sourceValue);
        if (value !== undefined) appleAlert[key] = value;
    }

    static #FillResponses(appleAlert, sourceAlert) {
        if (Array.isArray(appleAlert?.responses) && appleAlert.responses.length) return;
        const responses = WeatherAlerts.#BuildFlatBufferResponses(sourceAlert.guidelines, sourceAlert.responses);
        if (responses.length) appleAlert.responses = responses;
    }

    static #BuildFlatBufferResponses(guidelines, preferredResponses = []) {
        const responses = [];
        for (const response of WeatherAlerts.#BuildResponses(guidelines, preferredResponses)) {
            const value = WeatherAlerts.#FlatBufferWeatherAlertEnum("responses", response);
            if (value && !responses.includes(value)) responses.push(value);
        }
        return responses;
    }

    static #FindSourceAlert(appleAlert, sourceAlerts, usedSourceAlertIndexes, appleAlertIndex) {
        let bestIndex = -1;
        let bestScore = 0;
        for (let index = 0; index < sourceAlerts.length; index++) {
            if (usedSourceAlertIndexes.has(index)) continue;
            const score = WeatherAlerts.#ScoreSourceAlert(appleAlert, sourceAlerts[index]);
            if (score > bestScore) {
                bestScore = score;
                bestIndex = index;
            }
        }
        if (bestScore >= 30) return bestIndex;
        if (appleAlertIndex < sourceAlerts.length && !usedSourceAlertIndexes.has(appleAlertIndex)) return appleAlertIndex;
        return -1;
    }

    static #IsDebug() {
        return Console.logLevel === "DEBUG" || Console.logLevel === "ALL";
    }

    static #LogMergeAlertsStart(to, from) {
        if (!WeatherAlerts.#IsDebug()) return;
        Console.debug(
            "mergeAlerts",
            `appleAlertCount: ${to.length}`,
            `sourceAlertCount: ${from.length}`,
            `appleAlerts: ${JSON.stringify(
                to.map((alert, index) => WeatherAlerts.#WeatherAlertDebugSnapshot(alert, index)),
                null,
                2,
            )}`,
            `sourceAlerts: ${JSON.stringify(
                from.map((alert, index) => WeatherAlerts.#WeatherAlertDebugSnapshot(alert, index)),
                null,
                2,
            )}`,
        );
    }

    static #LogMergeAlertMatch(appleAlert, sourceAlerts, usedSourceAlertIndexes, appleAlertIndex, sourceAlertIndex) {
        if (!WeatherAlerts.#IsDebug()) return;
        const candidates = WeatherAlerts.#SourceAlertCandidates(appleAlert, sourceAlerts, usedSourceAlertIndexes);
        Console.debug(
            "mergeAlerts",
            `appleAlertIndex: ${appleAlertIndex}`,
            `selectedSourceAlertIndex: ${sourceAlertIndex}`,
            `selectedScore: ${candidates[0]?.score ?? 0}`,
            `usedSameIndexFallback: ${sourceAlertIndex === appleAlertIndex && (candidates[0]?.score ?? 0) < 30}`,
            `candidates: ${JSON.stringify(candidates, null, 2)}`,
            `appleAlert: ${JSON.stringify(WeatherAlerts.#WeatherAlertDebugSnapshot(appleAlert, appleAlertIndex), null, 2)}`,
            `sourceAlert: ${JSON.stringify(sourceAlertIndex >= 0 ? WeatherAlerts.#WeatherAlertDebugSnapshot(sourceAlerts[sourceAlertIndex], sourceAlertIndex) : undefined, null, 2)}`,
        );
    }

    static #LogMergeAlertSkip(appleAlertIndex) {
        if (!WeatherAlerts.#IsDebug()) return;
        Console.debug("mergeAlerts", `appleAlertIndex: ${appleAlertIndex}`, "skip: no matched source alert");
    }

    static #LogMergeAlertPatch(before, appleAlert, appleAlertIndex, sourceAlertIndex) {
        if (!WeatherAlerts.#IsDebug()) return;
        const after = WeatherAlerts.#WeatherAlertDebugSnapshot(appleAlert, appleAlertIndex);
        Console.debug("mergeAlerts", `appleAlertIndex: ${appleAlertIndex}`, `sourceAlertIndex: ${sourceAlertIndex}`, `changed: ${JSON.stringify(WeatherAlerts.#WeatherAlertDebugChanges(before, after), null, 2)}`, `after: ${JSON.stringify(after, null, 2)}`);
    }

    static #SourceAlertCandidates(appleAlert, sourceAlerts, usedSourceAlertIndexes) {
        const candidates = [];
        for (let index = 0; index < sourceAlerts.length; index++) {
            if (usedSourceAlertIndexes.has(index)) continue;
            candidates.push({
                index,
                score: WeatherAlerts.#ScoreSourceAlert(appleAlert, sourceAlerts[index]),
                sourceAlert: WeatherAlerts.#WeatherAlertDebugSnapshot(sourceAlerts[index], index),
            });
        }
        return candidates.sort((a, b) => b.score - a.score);
    }

    static #ScoreSourceAlert(appleAlert, sourceAlert) {
        let score = 0;
        const appleAreaId = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.areaId);
        const sourceAreaId = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.areaId);
        const appleAreaName = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.areaName);
        const sourceAreaName = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.areaName);
        const appleToken = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.token);
        const sourceToken = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.token);
        const appleDescription = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.description);
        const sourceDescription = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.description);
        const sourceEventName = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.eventName);
        const sourceMessage = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.message);
        const applePhenomenon = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.phenomenon);
        const sourcePhenomenon = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.phenomenon);
        const appleSeverity = WeatherAlerts.#NormalizeAlertMatchText(appleAlert?.severity);
        const sourceSeverity = WeatherAlerts.#NormalizeAlertMatchText(sourceAlert?.severity);

        if (appleAreaId && sourceAreaId && appleAreaId === sourceAreaId) score += 60;
        if (appleAreaName && sourceAreaName && appleAreaName === sourceAreaName) score += 40;
        if (appleToken && sourceToken && appleToken === sourceToken) score += 50;
        if (appleDescription && sourceEventName && appleDescription === sourceEventName) score += 50;
        if (appleDescription && sourcePhenomenon && appleDescription === sourcePhenomenon) score += 50;
        if (appleDescription && sourceDescription && sourceDescription.includes(appleDescription)) score += 40;
        if (appleDescription && sourceMessage && sourceMessage.includes(appleDescription)) score += 30;
        if (applePhenomenon && sourcePhenomenon && (applePhenomenon === sourcePhenomenon || sourcePhenomenon.includes(applePhenomenon))) score += 30;
        if (appleSeverity && sourceSeverity && appleSeverity === sourceSeverity && appleSeverity !== "unknown") score += 10;
        return score;
    }

    static #NormalizeAlertMatchText(value) {
        return String(value ?? "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "")
            .replace(/预警信号|预警|警报|报告/g, "");
    }

    static #WeatherAlertDebugSnapshot(alert, index) {
        return {
            index,
            id: alert?.id ?? alert?.identifier,
            areaId: alert?.areaId,
            areaName: alert?.areaName,
            description: alert?.description,
            eventName: alert?.eventName,
            message: alert?.message,
            token: alert?.token,
            phenomenon: alert?.phenomenon,
            severity: alert?.severity,
            significance: alert?.significance,
            urgency: alert?.urgency,
            certainty: alert?.certainty,
            importance: alert?.importance,
            source: alert?.source,
            effectiveTime: alert?.effectiveTime,
            eventOnsetTime: alert?.eventOnsetTime,
            eventEndTime: alert?.eventEndTime,
            expireTime: alert?.expireTime,
            issuedTime: alert?.issuedTime,
            responses: alert?.responses,
            guidelines: alert?.guidelines,
        };
    }

    static #WeatherAlertDebugChanges(before, after) {
        const changed = {};
        for (const key of Object.keys(after)) {
            if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) changed[key] = { before: before[key], after: after[key] };
        }
        return changed;
    }

    /**
     * 将提取后的来源记录构造成 WeatherKit REST WeatherAlert 数组。
     * Build the /api/v1/weatherAlerts JSON array consumed by Apple alertDetails.
     * @param {ExtractedWeatherAlerts} extracted 标准化后的来源数据；alert.source 映射官方页面“签发者”，areaName 映射“受影响区域”。
     * @param {WeatherAlertContext} context 构造上下文；identifier 用于稳定 UUID/areaId，attributionUrl 用于“查看警报来源”链接。
     * @returns {WeatherAlert[]} WeatherAlert 数组 / WeatherAlert array.
     */
    static Build(extracted, context) {
        const contextAreaId = context.identifier.match(/-(\d+)$/)?.[1];
        return extracted.alerts.map((alert, precedence) => {
            const uid = WeatherAlerts.#StableUUID(`${context.identifier}:${alert.identifier ?? precedence}`);
            const messages = [];
            for (const text of [alert.message, alert.standard, alert.guidelines?.filter(Boolean).join("\n")]) {
                if (text) messages.push({ language: context.language, text });
            }
            if (!messages.length && alert.description) messages.push({ language: context.language, text: alert.description });
            const responses = WeatherAlerts.#BuildResponses(alert.guidelines, alert.responses);
            const areaId = alert.areaId || contextAreaId;
            const areaName = alert.areaName || extracted.areaName;
            const effectiveTime = alert.effectiveTime ?? alert.issuedTime;
            const expireTime = alert.expireTime ?? "9999-12-31T23:59:59Z";
            const eventOnsetTime = alert.eventOnsetTime ?? effectiveTime;
            const eventEndTime = alert.eventEndTime ?? (alert.expireTime ? expireTime : undefined);
            const source = alert.source || extracted.source || "";
            const importance = alert.importance || WeatherAlerts.#ImportanceFromSeverity(alert.severity);
            const phenomenon = alert.phenomenon;
            const description = WeatherAlerts.#NormalizeWeatherAlertTitle(alert.description, alert.eventName);
            return {
                id: uid,
                ...(areaId ? { areaId } : {}),
                ...(areaName ? { areaName } : {}),
                attributionURL: context.attributionUrl.toString(),
                certainty: alert.certainty || "unknown",
                countryCode: context.countryCode ?? "",
                description,
                detailsUrl: `#${uid}`,
                effectiveTime,
                ...(eventEndTime ? { eventEndTime } : {}),
                ...(eventOnsetTime ? { eventOnsetTime } : {}),
                eventSource: context.eventSource ?? context.countryCode ?? "",
                expireTime,
                issuedTime: alert.issuedTime,
                ...(importance ? { importance } : {}),
                messages,
                name: "WeatherAlert",
                ...(phenomenon ? { phenomenon } : {}),
                precedence,
                responses,
                ...(alert.significance ? { significance: alert.significance } : {}),
                reportedAt: alert.reportedAt,
                severity: alert.severity,
                source,
                ...(alert.token ? { token: alert.token } : {}),
                urgency: alert.urgency || "unknown",
            };
        });
    }

    /**
     * 根据 Apple 官方样例中的 importance 分层，从来源严重度推导重要性。
     * Derive WeatherKit importance from source severity when upstream does not provide it.
     * @param {string} severity 预警严重度 / Alert severity.
     * @returns {"high" | "normal" | "low"} Apple WeatherAlert importance.
     */
    static #ImportanceFromSeverity(severity) {
        switch (
            String(severity ?? "")
                .trim()
                .toLowerCase()
        ) {
            case "extreme":
            case "severe":
                return "high";
            case "minor":
                return "low";
            case "moderate":
            default:
                return "normal";
        }
    }

    /**
     * 将来源防御指南压缩为 Apple 前端能识别的动作 token。
     * Convert source defense guidance into Apple-recognized action tokens.
     * @param {string[]} guidelines 防御指南 / Defense guidance.
     * @returns {string[]} 动作 token / Action tokens.
     */
    static #BuildResponses(guidelines, preferredResponses = []) {
        const responses = WeatherAlerts.#NormalizeResponses(preferredResponses);
        if (responses.length) return responses;

        const inferredResponses = [];
        for (const guideline of guidelines ?? []) {
            const response = WeatherAlerts.#ResponseFromGuideline(guideline);
            if (response && !inferredResponses.includes(response)) inferredResponses.push(response);
        }
        return inferredResponses.length ? inferredResponses : guidelines?.length ? ["monitor"] : [];
    }

    /**
     * 标准化动作 token 列表。
     * Normalize action token list.
     * @param {string[]} responses 动作 token / Action tokens.
     * @returns {string[]} 规范化后的动作 token / Normalized action tokens.
     */
    static #NormalizeResponses(responses) {
        const normalized = [];
        for (const response of responses ?? []) {
            const token = String(response ?? "").trim();
            if (token && !normalized.includes(token)) normalized.push(token);
        }
        return normalized;
    }

    /**
     * 根据单条防御指南推断 Apple 的动作 token。
     * Infer an Apple action token from one defense-guidance line.
     * @param {string} guideline 防御指南 / Defense guidance.
     * @returns {string | null} 动作 token / Action token.
     */
    static #ResponseFromGuideline(guideline) {
        const text = String(guideline ?? "")
            .trim()
            .toLowerCase();
        if (!text) return null;
        const compact = text.replace(/\s+/g, "");

        if (/撤离|疏散|转移|离开/.test(text) || compact.includes("evacuat")) return "evacuate";
        if (/就地|躲避|避难|避险|避风|室内|躲到|进入室内|待在室内/.test(text) || compact.includes("takeshelter") || compact.includes("seekshelter")) return "shelter";
        if (/执行|实施|预案|计划/.test(text) || compact.includes("execute") || compact.includes("carryout") || compact.includes("implement")) return "execute";
        if (/准备|防范|防护|备好|做好.*准备/.test(text) || compact.includes("prepare") || compact.includes("preparations")) return "prepare";
        if (/远离|避免|不要|切勿|勿|别/.test(text) || compact.includes("avoid") || compact.includes("stayaway") || compact.includes("keepaway") || compact.includes("donot") || compact.includes("dont")) return "avoid";
        if (/密切关注|持续关注|关注|留意|监测|观察|跟踪/.test(text) || compact.includes("monitor") || compact.includes("watch") || compact.includes("followup")) return "monitor";
        if (/评估|检查/.test(text) || compact.includes("assess") || compact.includes("inspect")) return "assess";
        if (/解除|恢复正常/.test(text) || compact.includes("allclear")) return "allClear";
        if (/无需|不需|无须/.test(text) || compact.includes("none")) return "none";
        return null;
    }

    static #FlatBufferWeatherAlertEnum(key, value) {
        const normalized = String(value ?? "").trim();
        if (!normalized) return "";
        switch (key) {
            case "certainty":
                return WeatherAlerts.#FlatBufferWeatherAlertCertainty(normalized);
            case "importance":
                return WeatherAlerts.#FlatBufferWeatherAlertImportance(normalized);
            case "responses":
                return WeatherAlerts.#FlatBufferWeatherAlertResponse(normalized);
            case "severity":
                return WeatherAlerts.#FlatBufferWeatherAlertSeverity(normalized);
            case "significance":
                return WeatherAlerts.#FlatBufferWeatherAlertSignificance(normalized);
            case "urgency":
                return WeatherAlerts.#FlatBufferWeatherAlertUrgency(normalized);
            default:
                return "";
        }
    }

    static #NormalizeFlatBufferWeatherAlertEnum(value) {
        return String(value ?? "")
            .trim()
            .replace(/[_\s-]+/g, "")
            .toLowerCase();
    }

    static #FlatBufferWeatherAlertCertainty(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "observed":
                return "OBSERVED";
            case "likely":
                return "LIKELY";
            case "possible":
                return "POSSIBLE";
            case "unlikely":
                return "UNLIKELY";
            case "unknown":
                return "UNKNOWN";
            default:
                return "";
        }
    }

    static #FlatBufferWeatherAlertImportance(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "high":
                return "HIGH";
            case "normal":
                return "NORMAL";
            case "low":
                return "LOW";
            default:
                return "";
        }
    }

    static #FlatBufferWeatherAlertResponse(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "evacuate":
                return "EVACUATE";
            case "shelter":
                return "SHELTER";
            case "execute":
                return "EXECUTE";
            case "prepare":
                return "PREPARE";
            case "avoid":
                return "AVOID";
            case "monitor":
                return "MONITOR";
            case "assess":
                return "ASSESS";
            case "allclear":
                return "ALL_CLEAR";
            case "none":
                return "NONE";
            default:
                return "";
        }
    }

    static #FlatBufferWeatherAlertSeverity(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "unknown":
                return "UNKNOWN";
            case "extreme":
                return "EXTREME";
            case "severe":
                return "SEVERE";
            case "moderate":
                return "MODERATE";
            case "minor":
                return "MINOR";
            default:
                return "";
        }
    }

    static #FlatBufferWeatherAlertSignificance(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "advisory":
                return "ADVISORY";
            case "watch":
                return "WATCH";
            case "warning":
                return "WARNING";
            case "statement":
                return "STATEMENT";
            case "emergency":
                return "EMERGENCY";
            case "unknown":
                return "UNKNOWN";
            default:
                return "";
        }
    }

    static #FlatBufferWeatherAlertUrgency(value) {
        switch (WeatherAlerts.#NormalizeFlatBufferWeatherAlertEnum(value)) {
            case "immediate":
                return "IMMEDIATE";
            case "expected":
                return "EXPECTED";
            case "future":
                return "FUTURE";
            case "past":
                return "PAST";
            case "unknown":
                return "UNKNOWN";
            default:
                return "";
        }
    }

    /**
     * 将来源标题规范化为 WeatherAlert 最终标题。
     * Normalize a provider headline into the final WeatherAlert title.
     * @param {string} description 预警标题 / Alert title.
     * @param {string} eventName 本地化事件名称 / Localized event name.
     * @returns {string} 规范化标题 / Normalized title.
     */
    static #NormalizeWeatherAlertTitle(description, eventName = "") {
        const title = String(description ?? "").trim();
        const fallback = WeatherAlerts.#TrimWeatherAlertTitle(eventName);
        if (!title) return fallback;

        const chinese = title.match(/^.+?(?:发布|更新|变更)\s*[:：]?\s*(.+)$/);
        if (chinese?.[1]) return WeatherAlerts.#TrimWeatherAlertTitle(chinese[1]);

        const issued = title.match(/^(.+?)\s+issued\b\s*[:：]?\s*(.+)$/i);
        if (issued?.[1] && issued?.[2]) {
            const titleBeforeIssued = WeatherAlerts.#TrimWeatherAlertTitle(issued[1]);
            const fallbackMatchesPrefix = Boolean(fallback) && WeatherAlerts.#NormalizeAlertMatchText(fallback) === WeatherAlerts.#NormalizeAlertMatchText(titleBeforeIssued);
            return fallbackMatchesPrefix ? fallback : WeatherAlerts.#FormatTranslatedEnglishAlertTitle(issued[2]) || fallback;
        }

        const issues = title.match(/^.+?\s+issues?\b\s*[:：]?\s*(.+)$/i);
        return issues?.[1] ? WeatherAlerts.#FormatTranslatedEnglishAlertTitle(issues[1]) || fallback : WeatherAlerts.#TrimWeatherAlertTitle(title) || fallback;
    }

    static #FormatTranslatedEnglishAlertTitle(title) {
        return WeatherAlerts.#TrimWeatherAlertTitle(title)
            .replace(/^(?:a|an|the)\s+/i, "")
            .replace(/\b\p{L}/gu, character => character.toUpperCase());
    }

    static #TrimWeatherAlertTitle(title) {
        return String(title ?? "")
            .trim()
            .replace(/\s*[[【][^\]】]+[\]】]\s*$/u, "")
            .replace(/\s*[。．.]+\s*$/gu, "")
            .replace(/预警信号$/u, "预警")
            .replace(/預警信號$/u, "預警");
    }

    /**
     * 为同一预警生成跨运行环境稳定的 UUID。
     * Generate a stable UUID for the same alert across supported runtimes.
     * @param {string} value UUID 输入 / UUID input.
     * @returns {string} UUID 字符串 / UUID string.
     */
    static #StableUUID(value) {
        const words = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35];
        for (let index = 0; index < words.length; index++) {
            for (let offset = 0; offset < value.length; offset++) {
                words[index] ^= value.charCodeAt(offset) + index;
                words[index] = Math.imul(words[index], 0x01000193);
            }
        }
        const bytes = new Uint8Array(16);
        const view = new DataView(bytes.buffer);
        for (let index = 0; index < words.length; index++) view.setUint32(index * 4, words[index]);
        bytes[6] = (bytes[6] & 0x0f) | 0x50;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
}

const ROOT_OFFSET_SIZE = 4;
const VTABLE_HEADER_SIZE = 4;
const VTABLE_ENTRY_SIZE = 2;
const OFFSET_FIELD_SIZE = 4;
const MAX_SCALAR_ALIGNMENT = 8;

/**
 * 校验 table 结构并返回布局元数据，错误消息携带标签。
 * Validate table structure and return layout metadata, with labeled error messages.
 * @param {ByteBuffer} source - FlatBuffer / FlatBuffer.
 * @param {number} tablePosition - table 位置 / Table position.
 * @param {number} start - arena 起点 / Arena start.
 * @param {number} end - arena 终点 / Arena end.
 * @param {string} label - 错误标签 / Error label.
 * @param {number} maxFieldCount - 允许的最大字段数 / Maximum allowed field count.
 * @returns {TableInspection} table 布局元数据 / Table layout metadata.
 */
function inspectTableStructure(source, tablePosition, start, end, label, maxFieldCount, checkFieldOffsets = true) {
	ensureRange(tablePosition, ROOT_OFFSET_SIZE, start, end, label);
	const vtablePosition = tablePosition - source.readInt32(tablePosition);
	ensureRange(vtablePosition, VTABLE_HEADER_SIZE, start, end, `${label} vtable`);

	const vtableLength = source.readUint16(vtablePosition);
	const objectLength = source.readUint16(vtablePosition + VTABLE_ENTRY_SIZE);
	if (vtableLength < VTABLE_HEADER_SIZE || vtableLength % VTABLE_ENTRY_SIZE !== 0) {
		throw new RangeError(`${label} has an invalid vtable length: ${vtableLength}`);
	}
	if (objectLength < ROOT_OFFSET_SIZE) throw new RangeError(`${label} has an invalid object length: ${objectLength}`);

	ensureRange(vtablePosition, vtableLength, start, end, `${label} vtable`);
	ensureRange(tablePosition, objectLength, start, end, label);

	const fieldCount = (vtableLength - VTABLE_HEADER_SIZE) / VTABLE_ENTRY_SIZE;
	if (fieldCount > maxFieldCount) throw new RangeError(`${label} declares ${fieldCount} fields, exceeding the verified maximum of ${maxFieldCount}`);
	if (checkFieldOffsets) {
		for (let id = 0; id < fieldCount; id++) {
			const fieldOffset = source.readUint16(vtablePosition + VTABLE_HEADER_SIZE + id * VTABLE_ENTRY_SIZE);
			if (fieldOffset !== 0 && (fieldOffset < ROOT_OFFSET_SIZE || fieldOffset >= objectLength)) {
				throw new RangeError(`${label} field ${id} has an invalid field offset: ${fieldOffset}`);
			}
		}
	}
	return { fieldCount, objectLength, vtableLength, vtablePosition };
}

/**
 * 校验二进制读取范围。
 * Validate a binary read range.
 * @param {number} position - 起点 / Start position.
 * @param {number} length - 长度 / Length.
 * @param {number} start - arena 起点 / Arena start.
 * @param {number} end - arena 终点 / Arena end.
 * @param {string} label - 错误标签 / Error label.
 * @returns {void}
 */
function ensureRange(position, length, start, end, label) {
	if (!Number.isSafeInteger(position) || !Number.isSafeInteger(length) || position < start || length < 0 || position + length > end) {
		throw new RangeError(`${label} is outside the FlatBuffer`);
	}
}

/**
 * @typedef {object} SlotBinary
 * @property {Uint8Array} bytes 二进制 arena / Binary arena.
 * @property {number} tablePosition 产品表相对 arena 起点的位置 / Product table position relative to the arena start.
 */

/**
 * @typedef {object} RootSlotFailure
 * @property {number} id 根 slot ID / Root slot ID.
 * @property {Error} error 读取失败 / Read failure.
 */

/**
 * 单个已请求根产品的读取或解码失败记录。
 * Read or decode failure record for one requested root product.
 *
 * @typedef {object} FlatBufferRootDecodeFailure
 * @property {string} name 根名称 / Root name.
 * @property {string} message 失败原因 / Failure message.
 */

/**
 * decodeWithReport 的分类报告。
 * Classified report returned by decodeWithReport.
 *
 * @typedef {object} FlatBufferRootDecodeReport
 * @property {Record<string, unknown>} json 已成功解码的根对象 / Successfully decoded root objects.
 * @property {string[]} missing 已请求但物理缺失的根名称；缺失是正常情况 / Requested root names absent from the source root; absence is normal.
 * @property {FlatBufferRootDecodeFailure[]} failures 已请求但读取或解码失败的根产品 / Requested root products that failed to read or decode.
 * @property {string[]} unknown 已请求但未注册 codec 的根名称 / Requested root names without a registered codec.
 */

/**
 * @typedef {object} RootSlotDictionary
 * @property {number} slotCount 根表声明的 slot 数量 / Slot count declared by the root table.
 * @property {number} presentSlotCount 根表中实际存在的 slot 数量 / Number of physically present root slots.
 * @property {Map<number, SlotBinary>} slots 有效 slot 字典 / Valid slot dictionary.
 * @property {RootSlotFailure[]} failures 可隔离的 slot 读取失败 / Isolated slot read failures.
 */

/**
 * @typedef {object} FlatBufferRootCodec
 * @property {new () => {__init(position: number, byteBuffer: ByteBuffer): unknown}} tableClass 产品表生成类 / Generated product table class.
 * @property {(table: unknown) => unknown} decode 产品表解码器 / Product table decoder.
 * @property {(builder: Builder, json: unknown) => number} encode 产品表编码器 / Product table encoder.
 */

/**
 * @typedef {object} FlatBufferRootProcessorOptions
 * @property {string} name 处理器名称和日志前缀 / Processor name and log prefix.
 * @property {Function} rootClass FlatBuffers 生成的根表类 / Generated FlatBuffers root table class.
 * @property {Readonly<Record<string, FlatBufferRootCodec>>} codecs 按根 accessor 名称注册的 codec / Codecs keyed by root accessor name.
 * @property {readonly string[]} configurableRootNames 受业务开关控制的根名称 / Root names controlled by business settings.
 */

/**
 * 使用生成的根表类配置 FlatBuffer 根 slot 编解码流程。
 * Configure FlatBuffer root-slot encoding and decoding with a generated root table class.
 */
class FlatBufferRootProcessor {
	#name;
	#fields;
	#fieldsById;
	#fieldsByName;
	#configurableRootNames;

	/**
	 * 创建并验证根表处理器配置。
	 * Create and validate a root table processor configuration.
	 * @param {FlatBufferRootProcessorOptions} options - 根表模型、codec 和运行期策略 / Root model, codecs, and runtime policy.
	 */
	constructor(options) {
		if (!options || typeof options !== "object" || Array.isArray(options)) throw new TypeError("FlatBufferRootProcessor options must be an object");

		try {
			if (typeof options.name !== "string" || options.name.length === 0) throw new TypeError("FlatBufferRootProcessor name must be a non-empty string");
			if (typeof options.rootClass !== "function" || !options.rootClass.prototype || typeof options.rootClass.prototype.__init !== "function") {
				throw new TypeError(`${options.name} rootClass must be a generated FlatBuffers table class`);
			}
			if (!options.codecs || typeof options.codecs !== "object" || Array.isArray(options.codecs)) {
				throw new TypeError(`${options.name} codecs must be an object`);
			}
			if (!Array.isArray(options.configurableRootNames)) throw new TypeError(`${options.name} configurableRootNames must be an array`);

			const rootNames = Object.getOwnPropertyNames(options.rootClass.prototype).filter(name => !["constructor", "__init"].includes(name));
			for (const rootName of rootNames) {
				if (typeof options.rootClass.prototype[rootName] !== "function") throw new TypeError(`${options.name} root accessor ${rootName} must be a function`);
				const suffix = `${rootName[0].toUpperCase()}${rootName.slice(1)}`;
				if (typeof options.rootClass[`add${suffix}`] !== "function") throw new TypeError(`${options.name} root accessor ${rootName} has no matching add${suffix}`);
			}

			const rootNameSet = new Set(rootNames);
			const codecs = new Map();
			for (const rootName of Object.keys(options.codecs)) {
				if (!rootNameSet.has(rootName)) throw new RangeError(`${options.name} codec ${rootName} is not a root accessor`);
				const codec = options.codecs[rootName];
				if (!codec || typeof codec !== "object" || Array.isArray(codec)) throw new TypeError(`${options.name} codec ${rootName} must be an object`);
				if (typeof codec.tableClass !== "function" || !codec.tableClass.prototype || typeof codec.tableClass.prototype.__init !== "function") {
					throw new TypeError(`${options.name} codec ${rootName} tableClass must be a generated FlatBuffers table class`);
				}
				if (typeof codec.decode !== "function") throw new TypeError(`${options.name} codec ${rootName} must provide decode`);
				if (typeof codec.encode !== "function") throw new TypeError(`${options.name} codec ${rootName} must provide encode`);
				codecs.set(rootName, Object.freeze({ decode: codec.decode, encode: codec.encode, tableClass: codec.tableClass }));
			}

			const configurableRootNames = new Set();
			for (const rootName of options.configurableRootNames) {
				if (typeof rootName !== "string" || rootName.length === 0) throw new TypeError(`${options.name} configurableRootNames must contain non-empty strings`);
				if (!rootNameSet.has(rootName)) throw new RangeError(`${options.name} configurable root ${rootName} is not a root accessor`);
				if (configurableRootNames.has(rootName)) throw new RangeError(`${options.name} configurable root ${rootName} is duplicated`);
				configurableRootNames.add(rootName);
			}

			const fields = rootNames.map((name, id) => Object.freeze({ codec: codecs.get(name), id, name }));
			this.#name = options.name;
			this.#fields = Object.freeze(fields);
			this.#fieldsById = new Map(fields.map(field => [field.id, field]));
			this.#fieldsByName = new Map(fields.map(field => [field.name, field]));
			this.#configurableRootNames = configurableRootNames;
		} catch (error) {
			Console.error(`${typeof options.name === "string" && options.name ? options.name : "FlatBufferRootProcessor"}.configure`, error);
			throw error;
		}
	}

	/**
	 * 根据处理器配置过滤受业务开关控制的根名称。
	 * Filter root names controlled by the processor's business configuration.
	 * @param {string[]} requestedRootNames - 原请求中的根名称 / Root names from the original request.
	 * @param {string[]} enabledRootNames - 当前启用的根名称 / Currently enabled root names.
	 * @returns {string[]} 保持原顺序的过滤结果 / Filtered names preserving their original order.
	 */
	filterRootNames(requestedRootNames, enabledRootNames) {
		try {
			this.#assertStringArray(requestedRootNames, "requestedRootNames");
			this.#assertStringArray(enabledRootNames, "enabledRootNames");
			const enabled = new Set(enabledRootNames);
			return requestedRootNames.filter(rootName => !this.#configurableRootNames.has(rootName) || enabled.has(rootName));
		} catch (error) {
			Console.error(`${this.#name}.filterRootNames`, error);
			throw error;
		}
	}

	/**
	 * 按物理 slot 顺序解码选中的根产品。
	 * Decode selected root products in physical slot order.
	 * @param {ByteBuffer} byteBuffer - 原始 FlatBuffer / Source FlatBuffer.
	 * @param {string[]} [rootNames=[]] - 要解码的根名称 / Root names to decode.
	 * @returns {Record<string, unknown>} 已成功解码的根对象 / Successfully decoded root objects.
	 */
	decode(byteBuffer, rootNames = []) {
		return this.decodeWithReport(byteBuffer, rootNames).json;
	}

	/**
	 * 按物理 slot 顺序解码选中的根产品，并返回分类报告。
	 * Decode selected root products in physical slot order and return a classified report.
	 *
	 * 报告区分三种可隔离的情况：物理缺失（源根表中没有该 slot）、
	 * 读取或解码失败（记 warn 日志并跳过该 slot，不影响其余 slot）、
	 * 以及未注册 codec 的未知名称。缺失是正常情况，不触发告警。
	 * 是否因失败而否决整体结果由调用方决定。
	 * The report distinguishes three isolated cases: physically missing (the slot is
	 * absent from the source root), read/decode failures (logged with warn and skipped
	 * without affecting the remaining slots), and requested names without a registered
	 * codec. Missing slots are normal and never raise warnings.
	 * Whether a failure vetoes the overall result is the caller's decision.
	 *
	 * @param {ByteBuffer} byteBuffer - 原始 FlatBuffer / Source FlatBuffer.
	 * @param {string[]} [rootNames=[]] - 要解码的根名称 / Root names to decode.
	 * @returns {FlatBufferRootDecodeReport} 解码结果与分类报告 / Decoded result and classified report.
	 */
	decodeWithReport(byteBuffer, rootNames = []) {
		try {
			this.#assertStringArray(rootNames, "rootNames");
		} catch (error) {
			Console.error(`${this.#name}.decode`, error);
			throw error;
		}

		const requested = new Set(rootNames);
		const json = {};
		let dictionary;
		try {
			dictionary = this.#readRootSlots(byteBuffer);
		} catch (error) {
			Console.error(`${this.#name}.decode`, error);
			throw error;
		}
		const slotReport = this.#logSlotDictionary("decode", dictionary);

		const presentIds = new Set([...dictionary.slots.keys(), ...dictionary.failures.map(failure => failure.id)]);
		const unknown = [...requested].filter(name => {
			const field = this.#fieldsByName.get(name);
			return !field || !field.codec;
		});
		const missing = [...requested].filter(name => {
			const field = this.#fieldsByName.get(name);
			if (!field) return false;
			return Boolean(field.codec) && !presentIds.has(field.id);
		});
		/** @type {{ name: string, message: string }[]} */
		const failures = [];
		const failureLabels = [];
		for (const { id, error } of dictionary.failures) {
			const field = this.#fieldsById.get(id);
			if (!field || !field.codec || !requested.has(field.name)) continue;
			const message = error.message;
			failures.push({ name: field.name, message });
			failureLabels.push(`${this.#slotLabel(id)}(${message})`);
		}
		let parsed = 0;

		for (const [id, frame] of [...dictionary.slots].sort(([left], [right]) => left - right)) {
			const field = this.#fieldsById.get(id);
			if (!field || !field.codec || !requested.has(field.name)) continue;

			try {
				const table = new field.codec.tableClass().__init(frame.tablePosition, new ByteBuffer(frame.bytes));
				json[field.name] = field.codec.decode(table);
				parsed++;
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				failures.push({ name: field.name, message });
				failureLabels.push(`${this.#slotLabel(id)}(${message})`);
			}
		}

		const unknownLabels = slotReport.unknownLabels;
		const message = `${this.#name}.decode.parse：已知 ${slotReport.knownCount}/${dictionary.presentSlotCount}，解析 ${parsed}/${dictionary.presentSlotCount}，失败 ${failureLabels.length}/${dictionary.presentSlotCount}，未知 ${unknownLabels.length}/${dictionary.presentSlotCount}；失败=[${failureLabels.join(", ")}]；未知=[${unknownLabels.join(", ")}]；请求未知=[${unknown.join(", ")}]；缺失=[${missing.join(", ")}]`;
		if (failureLabels.length || unknownLabels.length || unknown.length) Console.warn(message);
		else Console.debug(message);
		return { json, missing, failures, unknown };
	}

	/**
	 * 独立编译 patch slot，并与原始根表合并组装。
	 * Compile patch slots independently and merge them into the source root table.
	 * @param {ByteBuffer | undefined} [byteBuffer=undefined] - 原始 FlatBuffer；省略时创建新根表 / Source FlatBuffer; omit to create a new root table.
	 * @param {Record<string, unknown>} [patch={}] - 按根名称组织的实际修改 / Actual changes keyed by root name.
	 * @returns {Uint8Array} 完整 FlatBuffer / Complete FlatBuffer.
	 */
	encode(byteBuffer = undefined, patch = {}) {
		if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
			const error = new TypeError(`${this.#name}.encode patch must be an object`);
			Console.error(`${this.#name}.encode`, error);
			throw error;
		}

		const patchKeys = Object.keys(patch);
		const compiled = new Map();
		const failures = [];
		const unknown = [];
		let known = 0;

		for (const name of patchKeys) {
			const field = this.#fieldsByName.get(name);
			if (!field || !field.codec) {
				unknown.push(name);
				continue;
			}
			known++;

			try {
				const data = patch[name];
				if (!data || typeof data !== "object" || Array.isArray(data)) throw new TypeError(`${name} must be an object`);

				const builder = new Builder();
				const tableOffset = field.codec.encode(builder, data);
				if (!Number.isSafeInteger(tableOffset) || tableOffset <= 0) throw new Error(`${name} codec did not produce a table`);
				builder.finish(tableOffset);

				const bytes = builder.asUint8Array();
				const frameBuffer = new ByteBuffer(bytes);
				const tablePosition = frameBuffer.position() + frameBuffer.readUint32(frameBuffer.position());
				compiled.set(field.id, { bytes, tablePosition });
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				failures.push(`${this.#slotLabel(field.id)}(${message})`);
			}
		}

		const compileMessage = `${this.#name}.encode.compile：已知 ${known}/${patchKeys.length}，编译 ${compiled.size}/${patchKeys.length}，失败 ${failures.length}/${patchKeys.length}，未知 ${unknown.length}/${patchKeys.length}；失败=[${failures.join(", ")}]；未知=[${unknown.join(", ")}]`;
		if (failures.length || unknown.length) Console.warn(compileMessage);
		else Console.debug(compileMessage);

		let sourceDictionary;
		if (byteBuffer !== undefined) {
			try {
				sourceDictionary = this.#readRootSlots(byteBuffer);
			} catch (error) {
				Console.error(`${this.#name}.encode`, error);
				throw error;
			}
		} else {
			sourceDictionary = { failures: [], presentSlotCount: 0, slotCount: 0, slots: new Map() };
		}
		this.#logSlotDictionary("encode", sourceDictionary);

		if (byteBuffer !== undefined && compiled.size === 0) {
			return byteBuffer.bytes().subarray(byteBuffer.position(), byteBuffer.capacity());
		}

		const slots = new Map(sourceDictionary.slots);
		for (const [id, frame] of compiled) slots.set(id, frame);

		try {
			const rawBody = this.#writeRootSlots(
				{
					failures: [],
					presentSlotCount: slots.size,
					slotCount: sourceDictionary.slotCount,
					slots,
				},
				this.#fields.length,
			);
			Console.debug(`${this.#name}.encode.assemble：输出 ${slots.size} 个 slot，替换 ${compiled.size} 个 slot`);
			return rawBody;
		} catch (error) {
			Console.error(`${this.#name}.encode`, error);
			throw error;
		}
	}

	/**
	 * 校验字符串数组 API 契约。
	 * Validate a string-array API contract.
	 * @param {unknown} value - 待校验值 / Value to validate.
	 * @param {string} label - 参数名称 / Parameter name.
	 * @returns {void}
	 */
	#assertStringArray(value, label) {
		if (!Array.isArray(value) || value.some(item => typeof item !== "string")) throw new TypeError(`${this.#name}.${label} must be an array of strings`);
	}

	/**
	 * 顺序扫描根 vtable，并让所有有效 slot 共享原始 arena。
	 * Scan the root vtable sequentially while sharing the source arena across valid slots.
	 * @param {ByteBuffer} source - 原始 FlatBuffer / Source FlatBuffer.
	 * @returns {RootSlotDictionary} 根 slot 字典 / Root slot dictionary.
	 */
	#readRootSlots(source) {
		if (!source || typeof source.position !== "function" || typeof source.capacity !== "function" || typeof source.bytes !== "function") {
			throw new TypeError(`${this.#name} source must be a FlatBuffers ByteBuffer`);
		}

		const sourceStart = source.position();
		const sourceEnd = source.capacity();
		this.#ensureRange(sourceStart, ROOT_OFFSET_SIZE, sourceStart, sourceEnd, "root offset");

		const rootPosition = sourceStart + source.readUint32(sourceStart);
		const rootTable = this.#inspectTable(source, rootPosition, sourceStart, sourceEnd, "root table", false);
		const slotCount = (rootTable.vtableLength - VTABLE_HEADER_SIZE) / VTABLE_ENTRY_SIZE;
		const bytes = source.bytes().subarray(sourceStart, sourceEnd);
		const slots = new Map();
		const failures = [];
		let presentSlotCount = 0;

		for (let id = 0; id < slotCount; id++) {
			const fieldOffset = source.readUint16(rootTable.vtablePosition + VTABLE_HEADER_SIZE + id * VTABLE_ENTRY_SIZE);
			if (fieldOffset === 0) continue;
			presentSlotCount++;

			try {
				if (fieldOffset < ROOT_OFFSET_SIZE || fieldOffset + OFFSET_FIELD_SIZE > rootTable.objectLength) {
					throw new Error(`root slot ${id} has an invalid field offset: ${fieldOffset}`);
				}

				const fieldPosition = rootPosition + fieldOffset;
				this.#ensureRange(fieldPosition, OFFSET_FIELD_SIZE, sourceStart, sourceEnd, `root slot ${id}`);
				const relativeOffset = source.readUint32(fieldPosition);
				if (relativeOffset === 0) throw new Error(`root slot ${id} has a null table offset`);

				const tablePosition = fieldPosition + relativeOffset;
				this.#inspectTable(source, tablePosition, sourceStart, sourceEnd, `root slot ${id} table`);
				slots.set(id, { bytes, tablePosition: tablePosition - sourceStart });
			} catch (error) {
				failures.push({ id, error: error instanceof Error ? error : new Error(String(error)) });
			}
		}

		return { failures, presentSlotCount, slotCount, slots };
	}

	/**
	 * 将唯一 arena 嵌入一次，并重新组装根表。
	 * Embed each unique arena once and reassemble the root table.
	 * @param {RootSlotDictionary} dictionary - 待组装字典 / Dictionary to assemble.
	 * @param {number} schemaSlotCount - 当前模型的根 slot 数 / Root slot count of the current model.
	 * @returns {Uint8Array} 完整 FlatBuffer / Complete FlatBuffer.
	 */
	#writeRootSlots(dictionary, schemaSlotCount) {
		if (!dictionary || !(dictionary.slots instanceof Map)) throw new TypeError("FlatBuffer root slot dictionary must contain a slots Map");
		if (!Number.isSafeInteger(dictionary.slotCount) || dictionary.slotCount < 0) throw new RangeError(`Invalid FlatBuffer root slot count: ${dictionary.slotCount}`);
		if (!Number.isSafeInteger(schemaSlotCount) || schemaSlotCount < 0) throw new RangeError(`Invalid FlatBuffer schema slot count: ${schemaSlotCount}`);

		const builder = new Builder();
		const arenaOffsets = new Map();
		const tableOffsets = new Map();
		let slotCount = Math.max(dictionary.slotCount, schemaSlotCount);

		for (const [id, frame] of [...dictionary.slots].sort(([left], [right]) => left - right)) {
			if (!Number.isSafeInteger(id) || id < 0) throw new RangeError(`Invalid FlatBuffer root slot: ${id}`);
			if (!frame || !(frame.bytes instanceof Uint8Array)) throw new TypeError(`FlatBuffer root slot ${id} must contain Uint8Array bytes`);
			if (!Number.isSafeInteger(frame.tablePosition)) throw new RangeError(`Invalid FlatBuffer root slot ${id} table position: ${frame.tablePosition}`);

			const frameBuffer = new ByteBuffer(frame.bytes);
			this.#inspectTable(frameBuffer, frame.tablePosition, 0, frame.bytes.length, `root slot ${id} table`);

			let arenaStartOffset = arenaOffsets.get(frame.bytes);
			if (arenaStartOffset === undefined) {
				builder.startVector(1, frame.bytes.length, MAX_SCALAR_ALIGNMENT);
				for (let index = frame.bytes.length - 1; index >= 0; index--) builder.writeInt8(frame.bytes[index]);
				arenaStartOffset = builder.endVector() - OFFSET_FIELD_SIZE;
				arenaOffsets.set(frame.bytes, arenaStartOffset);
			}

			tableOffsets.set(id, arenaStartOffset - frame.tablePosition);
			slotCount = Math.max(slotCount, id + 1);
		}

		builder.startObject(slotCount);
		for (const [id, offset] of [...tableOffsets].sort(([left], [right]) => left - right)) builder.addFieldOffset(id, offset, 0);
		const root = builder.endObject();
		builder.finish(root);
		return builder.asUint8Array();
	}

	/**
	 * 校验 table 与 vtable 边界。
	 * Validate table and vtable boundaries.
	 * @param {ByteBuffer} source - FlatBuffer / FlatBuffer.
	 * @param {number} tablePosition - table 位置 / Table position.
	 * @param {number} sourceStart - arena 起点 / Arena start.
	 * @param {number} sourceEnd - arena 终点 / Arena end.
	 * @param {string} label - 错误标签 / Error label.
	 * @returns {{objectLength: number, vtableLength: number, vtablePosition: number}} table 元数据 / Table metadata.
	 */
	/**
	 * 校验 table 与 vtable 边界。
	 * Validate table and vtable boundaries.
	 * @param {ByteBuffer} source - FlatBuffer / FlatBuffer.
	 * @param {number} tablePosition - table 位置 / Table position.
	 * @param {number} sourceStart - arena 起点 / Arena start.
	 * @param {number} sourceEnd - arena 终点 / Arena end.
	 * @param {string} label - 错误标签 / Error label.
	 * @returns {TableInspection} table 布局元数据 / Table layout metadata.
	 */
	#inspectTable(source, tablePosition, sourceStart, sourceEnd, label, checkFieldOffsets = true) {
		return inspectTableStructure(source, tablePosition, sourceStart, sourceEnd, label, Number.POSITIVE_INFINITY, checkFieldOffsets);
	}

	/**
	 * 校验二进制读取范围。
	 * Validate a binary read range.
	 * @param {number} position - 起点 / Start position.
	 * @param {number} length - 长度 / Length.
	 * @param {number} start - arena 起点 / Arena start.
	 * @param {number} end - arena 终点 / Arena end.
	 * @param {string} label - 错误标签 / Error label.
	 * @returns {void}
	 */
	#ensureRange(position, length, start, end, label) {
		ensureRange(position, length, start, end, label);
	}

	/**
	 * 汇总 slot 字典读取结果。
	 * Summarize a root-slot dictionary read.
	 * @param {"encode" | "decode"} operation - 操作名称 / Operation name.
	 * @param {RootSlotDictionary} dictionary - 根 slot 字典 / Root slot dictionary.
	 * @returns {{knownCount: number, unknownLabels: string[]}} 后续解析统计 / Statistics for the parse phase.
	 */
	#logSlotDictionary(operation, dictionary) {
		const ids = [...dictionary.slots.keys(), ...dictionary.failures.map(failure => failure.id)].sort((left, right) => left - right);
		const knownCount = ids.filter(id => {
			const field = this.#fieldsById.get(id);
			if (!field) return false;
			return Boolean(field.codec);
		}).length;
		const unknownLabels = ids
			.filter(id => {
				const field = this.#fieldsById.get(id);
				return !field || !field.codec;
			})
			.map(id => this.#slotLabel(id));
		const failureLabels = dictionary.failures.map(({ id, error }) => `${this.#slotLabel(id)}(${error.message})`);
		const message = `${this.#name}.${operation}.slots：已知 ${knownCount}/${dictionary.presentSlotCount}，读取 ${dictionary.slots.size}/${dictionary.presentSlotCount}，失败 ${failureLabels.length}/${dictionary.presentSlotCount}，未知 ${unknownLabels.length}/${dictionary.presentSlotCount}；失败=[${failureLabels.join(", ")}]；未知=[${unknownLabels.join(", ")}]`;
		if (failureLabels.length || unknownLabels.length) Console.warn(message);
		else Console.debug(message);
		return { knownCount, unknownLabels };
	}

	/**
	 * 将 slot ID 格式化为模型名称或物理编号。
	 * Format a slot ID as a model name or physical identifier.
	 * @param {number} id - 根 slot ID / Root slot ID.
	 * @returns {string} 日志标签 / Log label.
	 */
	#slotLabel(id) {
		const field = this.#fieldsById.get(id);
		return field ? `${field.name}#${id}` : `slot#${id}`;
	}
}

var database = {
    WeatherKit: {
        Settings: {
            // 只有插件会修改的产品允许被配置关闭；其余 Apple 数据集必须始终透传。
            DataSets: ["airQuality", "currentWeather", "forecastDaily", "forecastHourly", "forecastNextHour", "weatherAlerts"],
            Weather: { Replace: ["CN"], Provider: "ColorfulClouds" },
            WeatherAlerts: { Provider: "QWeatherWeb" },
            NextHour: { Provider: "ColorfulClouds" },
            AirQuality: {
                Current: { Pollutants: { Provider: "ColorfulClouds", Units: { Replace: [], Mode: "Scale" } }, Index: { Replace: ["HJ6332012"], Provider: "Calculate", ForceCNPrimaryPollutants: true } },
                Comparison: { ReplaceWhenCurrentChange: false, Yesterday: { PollutantsProvider: "QWeather", IndexProvider: "ColorfulCloudsUS" } },
                Calculate: { Algorithm: "EU_EAQI", AllowOverRange: true },
            },
            API: { WAQI: { Token: null }, QWeather: { Token: "bdd98ec1d87747f3a2e8b1741a5af796", Host: "devapi.qweather.com" }, ColorfulClouds: { Token: "Y2FpeXVuX25vdGlmeQ==" } },
        },
        Configs: {
            Availability: {
                v1: ["currentWeather", "dailyForecast", "hourlyForecast", "minuteForecast", "weatherAlerts"],
                v2: ["airQuality", "currentWeather", "forecastDaily", "forecastHourly", "forecastPeriodic", "historicalComparisons", "weatherChanges", "forecastNextHour", "weatherAlerts", "weatherAlertNotifications", "news"],
            },
            DataSets: {
                airQuality: "airQuality",
                currentWeather: "currentWeather",
                forecastDaily: "forecastDaily",
                forecastHourly: "forecastHourly",
                forecastNextHour: "forecastNextHour",
                news: "news",
                weatherAlerts: "weatherAlerts",
                weatherChange: "weatherChanges",
                trendComparison: "historicalComparisons",
                locationInfo: "locationInfo",
            },
        },
    },
    Default: {
        Settings: { Storage: "PersistentStore", LogLevel: "WARN" },
        Configs: {
            Storefront: {
                AE: "143481",
                AF: "143610",
                AG: "143540",
                AI: "143538",
                AL: "143575",
                AM: "143524",
                AO: "143564",
                AR: "143505",
                AT: "143445",
                AU: "143460",
                AZ: "143568",
                BA: "143612",
                BB: "143541",
                BD: "143490",
                BE: "143446",
                BF: "143578",
                BG: "143526",
                BH: "143559",
                BJ: "143576",
                BM: "143542",
                BN: "143560",
                BO: "143556",
                BR: "143503",
                BS: "143539",
                BT: "143577",
                BW: "143525",
                BY: "143565",
                BZ: "143555",
                CA: "143455",
                CD: "143613",
                CG: "143582",
                CH: "143459",
                CI: "143527",
                CL: "143483",
                CM: "143574",
                CN: "143465",
                CO: "143501",
                CR: "143495",
                CV: "143580",
                CY: "143557",
                CZ: "143489",
                DE: "143443",
                DK: "143458",
                DM: "143545",
                DO: "143508",
                DZ: "143563",
                EC: "143509",
                EE: "143518",
                EG: "143516",
                ES: "143454",
                FI: "143447",
                FJ: "143583",
                FM: "143591",
                FR: "143442",
                GA: "143614",
                GB: "143444",
                GD: "143546",
                GF: "143615",
                GH: "143573",
                GM: "143584",
                GR: "143448",
                GT: "143504",
                GW: "143585",
                GY: "143553",
                HK: "143463",
                HN: "143510",
                HR: "143494",
                HU: "143482",
                ID: "143476",
                IE: "143449",
                IL: "143491",
                IN: "143467",
                IQ: "143617",
                IS: "143558",
                IT: "143450",
                JM: "143511",
                JO: "143528",
                JP: "143462",
                KE: "143529",
                KG: "143586",
                KH: "143579",
                KN: "143548",
                KP: "143466",
                KR: "143466",
                KW: "143493",
                KY: "143544",
                KZ: "143517",
                TC: "143552",
                TD: "143581",
                TJ: "143603",
                TH: "143475",
                TM: "143604",
                TN: "143536",
                TO: "143608",
                TR: "143480",
                TT: "143551",
                TW: "143470",
                TZ: "143572",
                LA: "143587",
                LB: "143497",
                LC: "143549",
                LI: "143522",
                LK: "143486",
                LR: "143588",
                LT: "143520",
                LU: "143451",
                LV: "143519",
                LY: "143567",
                MA: "143620",
                MD: "143523",
                ME: "143619",
                MG: "143531",
                MK: "143530",
                ML: "143532",
                MM: "143570",
                MN: "143592",
                MO: "143515",
                MR: "143590",
                MS: "143547",
                MT: "143521",
                MU: "143533",
                MV: "143488",
                MW: "143589",
                MX: "143468",
                MY: "143473",
                MZ: "143593",
                NA: "143594",
                NE: "143534",
                NG: "143561",
                NI: "143512",
                NL: "143452",
                NO: "143457",
                NP: "143484",
                NR: "143606",
                NZ: "143461",
                OM: "143562",
                PA: "143485",
                PE: "143507",
                PG: "143597",
                PH: "143474",
                PK: "143477",
                PL: "143478",
                PT: "143453",
                PW: "143595",
                PY: "143513",
                QA: "143498",
                RO: "143487",
                RS: "143500",
                RU: "143469",
                RW: "143621",
                SA: "143479",
                SB: "143601",
                SC: "143599",
                SE: "143456",
                SG: "143464",
                SI: "143499",
                SK: "143496",
                SL: "143600",
                SN: "143535",
                SR: "143554",
                ST: "143598",
                SV: "143506",
                SZ: "143602",
                UA: "143492",
                UG: "143537",
                US: "143441",
                UY: "143514",
                UZ: "143566",
                VC: "143550",
                VE: "143502",
                VG: "143543",
                VN: "143471",
                VU: "143609",
                XK: "143624",
                YE: "143571",
                ZA: "143472",
                ZM: "143622",
                ZW: "143605",
            },
        },
    },
};

function createProcessor(name, model) {
    // 保留占位槽的物理顺序，仅注册有定义的产品。
    const roots = model.Schema.tables.Weather.filter(field => field.type !== "ReservedProduct");
    return new FlatBufferRootProcessor({
        name,
        rootClass: model.Weather,
        configurableRootNames: database.WeatherKit.Settings.DataSets,
        codecs: Object.fromEntries(
            roots.map(({ name, type }) => [
                name,
                {
                    tableClass: model[type],
                    decode: table => model.Codec.decode(type, table, { uuidStrings: true }),
                    encode: (builder, data) => model.Codec.encode(type, builder, data),
                },
            ]),
        ),
    });
}

const wk2 = createProcessor("WeatherKit2", Ee);
const wk3 = createProcessor("WeatherKit3", ke);

class WeatherKit {
    static getProcessor(version) {
        switch (version) {
            case "v2":
                return wk2;
            case "v3":
                return wk3;
            default:
                throw new RangeError(`Unsupported WeatherKit version: ${version}`);
        }
    }
}

function mergeWeatherKitAvailability(appleCapabilities, pluginCapabilities = []) {
    if (!Array.isArray(appleCapabilities)) return appleCapabilities;

    // 在 Apple 返回值上补齐插件能力，避免系统新增 capability 被固定列表吞掉。
    return [...new Set([...appleCapabilities, ...pluginCapabilities])];
}

function parseWeatherKitURL(url = new URL($request.url)) {
    Console.info("☑️ parseWeatherKitURL");
    const result = {
        version: undefined,
        language: undefined,
        scale: undefined,
        latitude: undefined,
        longitude: undefined,
        country: undefined,
        dataSets: [],
    };
    switch (url.pathname) {
        case "/api/v1/weatherAlerts": {
            const coordinates = url.searchParams
                .get("ids")
                ?.trim()
                .match(/^(?<latitude>-?(?:\d+(?:\.\d+)?|\.\d+)),(?<longitude>-?(?:\d+(?:\.\d+)?|\.\d+))$/)?.groups;
            result.version = "v1";
            result.language = url.searchParams.get("lang")?.trim() || "zh-CN";
            result.country = url.searchParams.get("country")?.toUpperCase() || "CN";
            if (coordinates) {
                const latitude = Number(coordinates.latitude);
                const longitude = Number(coordinates.longitude);
                if (Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180) {
                    result.latitude = coordinates.latitude;
                    result.longitude = coordinates.longitude;
                }
            }
            break;
        }
        default: {
            const scaleParameters = url.pathname.match(/^\/api\/(?<version>v1)\/airQualityScale\/(?<language>[A-Z0-9]+(?:-[A-Z0-9]+)*)\/(?<scale>[^/]+)$/i)?.groups;
            if (scaleParameters) {
                result.version = scaleParameters.version;
                result.language = scaleParameters.language;
                result.scale = scaleParameters.scale;
                break;
            }
            const parameters = url.pathname.match(/^\/api\/(?<version>v1|v2|v3)\/(availability|weather)\/(?<locale>[A-Z0-9]+(?:-[A-Z0-9]+)*)\/(?<latitude>-?\d+\.?\d*)\/(?<longitude>-?\d+\.?\d*)$/i)?.groups;
            const localeParts = parameters?.locale?.split("-") || [];
            let localeCountry;
            // BCP 47 locale 的末段只有两位字母时才视作地区，保留 zh-Hans 这类 script。
            // Treat the final BCP 47 subtag as a region only when it contains two letters, preserving scripts such as zh-Hans.
            if (localeParts.length > 1 && /^[A-Z]{2}$/i.test(localeParts.at(-1))) localeCountry = localeParts.pop().toUpperCase();
            result.version = parameters?.version;
            result.language = localeParts.join("-") || undefined;
            switch (result.version) {
                case "v2":
                case "v3":
                    result.latitude = Number(parameters.latitude);
                    result.longitude = Number(parameters.longitude);
                    break;
                case "v1":
                default:
                    result.latitude = parameters?.latitude;
                    result.longitude = parameters?.longitude;
                    break;
            }
            result.country = url.searchParams.get("country")?.toUpperCase() || localeCountry;
            result.dataSets = url.searchParams.get("dataSets")?.split(",") || [];
            break;
        }
    }
    Console.info("✅ parseWeatherKitURL", `🟧version: ${result.version} 🟧language: ${result.language} 🟧country: ${result.country}`, `🟧latitude: ${result.latitude} 🟧longitude: ${result.longitude}`);
    return result;
}

/**
 * 存储配置读取与合并结果。
 * Merged storage result object.
 *
 * @typedef {object} StorageProfile
 * @property {Record<string, any>} Settings 运行设置 / Runtime settings.
 * @property {Record<string, any>} Configs 静态配置 / Static configs.
 * @property {Record<string, any>} Caches 缓存数据 / Runtime caches.
 */

/**
 * 读取并合并默认配置、持久化配置与 `$argument`。
 * Read and merge default config, persisted config and `$argument`.
 *
 * 注意：`Configs` 与 `Caches` 始终按每个 profile（`names`）合并；`Settings` 的合并顺序由 `$argument.Storage` 控制（支持别名）。
 * Note: `Configs` and `Caches` are always merged per-profile (`names`); the merge order for `Settings` is controlled by `$argument.Storage` (aliases supported).
 *
 * 合并来源与顺序由 `$argument.Storage` 控制（支持以下值 / 别名）：
 * Merge source order is controlled by `$argument.Storage` (accepted values / aliases):
 * - `Argument` / `$argument`: `database[name]` -> `PersistentStore[name]` -> `$argument`
 * - `PersistentStore` / `BoxJs` / `boxjs` / `$persistentStore` / `undefined`（默认）：`database[name]` -> `$argument` -> `PersistentStore[name]`
 * - `database`: 仅 `database[name]`
 *
 * 注意：字符串比较为精确匹配（区分大小写）。
 *
 * @since 2.1.3
 * @link https://github.com/NanoCat-Me/utils/blob/main/getStorage.mjs
 * @author VirgilClyne
 * @param {string} key 持久化主键 / Persistent store key.
 * @param {string|string[]|Array<string|string[]>} names 目标配置名 / Target profile names.
 * @param {Record<string, any>} database 默认数据库 / Default database object.
 * @returns {StorageProfile}
 *
 * @module getStorage
 * @default
 */
function getStorage(key, names, database) {
	if (database?.Default?.Settings?.LogLevel) Console.logLevel = database.Default.Settings.LogLevel;
	Console.debug("☑️ getStorage");
	names = [names].flat(Number.POSITIVE_INFINITY);
	/***************** Default *****************/
	const Root = { Settings: database?.Default?.Settings || {}, Configs: database?.Default?.Configs || {}, Caches: {} };
	Console.debug("Default", `Root.Settings类型: ${typeof Root.Settings}`, `Root.Settings: ${JSON.stringify(Root.Settings)}`);
	/***************** PersistentStore *****************/
	// 包装为局部变量，用完释放内存
	// BoxJs 的清空操作返回假值空字符串, 逻辑或操作符会在左侧操作数为假值时返回右侧操作数。
	const PersistentStore = Storage.getItem(key, {});
	if (PersistentStore) {
		Console.debug("☑️ PersistentStore", `PersistentStore类型: ${typeof PersistentStore}`, `PersistentStore内容: ${JSON.stringify(PersistentStore || {})}`);
		names.forEach(name => {
			if (typeof PersistentStore?.[name]?.Settings === "string") {
				PersistentStore[name].Settings = JSON.parse(PersistentStore[name].Settings || "{}");
			}
			if (typeof PersistentStore?.[name]?.Caches === "string") {
				PersistentStore[name].Caches = JSON.parse(PersistentStore[name].Caches || "{}");
			}
		});
		if (PersistentStore.LogLevel) Console.logLevel = PersistentStore.LogLevel;
		Console.debug("✅ PersistentStore", `Root.Settings类型: ${typeof Root.Settings}`, `Root.Settings: ${JSON.stringify(Root.Settings)}`);
	}
	/***************** Merge *****************/
	names.forEach(name => {
		Lodash.merge(Root.Configs, database?.[name]?.Configs);
		Lodash.merge(Root.Caches, PersistentStore?.[name]?.Caches);
	});
	switch ($argument.Storage) {
		case "Argument":
		case "$argument":
			names.forEach(name => {
				Lodash.merge(Root.Settings, database?.[name]?.Settings, PersistentStore?.[name]?.Settings);
			});
			Lodash.merge(Root.Settings, $argument);
			break;
		case "BoxJs":
		case "boxjs":
		case "PersistentStore":
		case "$persistentStore":
		case undefined:
		default:
			names.forEach(name => {
				Lodash.merge(Root.Settings, database?.[name]?.Settings);
			});
			Lodash.merge(Root.Settings, $argument);
			names.forEach(name => {
				Lodash.merge(Root.Settings, PersistentStore?.[name]?.Settings);
			});
			break;
		case "database":
			names.forEach(name => {
				Lodash.merge(Root.Settings, database?.[name]?.Settings);
			});
			break;
	}
	if (Root.Settings.LogLevel) Console.logLevel = Root.Settings.LogLevel;
	Console.debug("✅ Merge", `Root.Settings类型: ${typeof Root.Settings}`, `Root.Settings: ${JSON.stringify(Root.Settings)}`);
	/***************** traverseObject *****************/
	traverseObject(Root.Settings, (key, value) => {
		Console.debug("☑️ traverseObject", `${key}: ${typeof value}`, `${key}: ${JSON.stringify(value)}`);
		switch (typeof value) {
			case "string":
				switch (value) {
					case "true":
					case "false":
					case "[]":
						value = JSON.parse(value); // 字符串转Boolean/空数组
						break;
					default:
						if (value.includes(","))
							value = value2array(value).map(item => string2number(item)); // 字符串转数组转数字
						else value = string2number(value); // 字符串转数字
				}
				break;
		}
		return value;
	});
	Console.debug("✅ traverseObject", `Root.Settings类型: ${typeof Root.Settings}`, `Root.Settings: ${JSON.stringify(Root.Settings)}`);
	Console.debug("✅ getStorage");
	return Root;
}

/**
 * 深度遍历对象并用回调替换叶子值。
 * Deep-walk an object and replace leaf values using callback.
 *
 * @param {Record<string, any>} o 目标对象 / Target object.
 * @param {(key: string, value: any) => any} c 处理回调 / Transformer callback.
 * @returns {Record<string, any>}
 */
function traverseObject(o, c) {
	for (const t in o) {
		const n = o[t];
		o[t] = "object" === typeof n && null !== n ? traverseObject(n, c) : c(t, n);
	}
	return o;
}

/**
 * 将纯数字字符串转换为数字。
 * Convert integer-like string into number.
 *
 * @param {string} string 输入字符串 / Input string.
 * @returns {string|number}
 */
function string2number(string) {
	if (/^\d+$/.test(string)) string = Number.parseInt(string, 10);
	return string;
}

/**
 * 将值包装为数组。
 * Split value into array.
 *
 * @param {string|number|boolean|string[]|null|undefined} value 输入值 / Input value.
 * @returns {(string|number|boolean)[]}
 */
function value2array(value) {
	switch (typeof value) {
		case "string":
			return value.split(",");
		case "number":
		case "boolean":
			return [value];
		default:
			return value || [];
	}
}

/**
 * Set Environment Variables
 * @author VirgilClyne
 * @param {String} name - Persistent Store Key
 * @param {Array} platforms - Platform Names
 * @param {Object} database - Default DataBase
 * @return {Object} { Settings, Caches, Configs }
 */
function setENV(name, platforms, database) {
    Console.info("☑️ Set Environment Variables");
    const { Settings, Caches, Configs } = getStorage(name, platforms, database);
    /***************** Settings *****************/
    Console.info(`typeof Settings: ${typeof Settings}`, `Settings: ${JSON.stringify(Settings, null, 2)}`);
    string2array("DataSets");
    string2array("Weather.Replace");
    string2array("AirQuality.Current.Index.Replace");
    string2array("AirQuality.Current.Pollutants.Units.Replace");
    /***************** Caches *****************/
    //Console.debug(`typeof Caches: ${typeof Caches}`, `Caches: ${JSON.stringify(Caches)}`);
    /***************** Configs *****************/
    //Configs.Storefront = new Map(Configs.Storefront);
    if (Configs.Locale) Configs.Locale = new Map(Configs.Locale);
    if (Configs.i18n) for (const type in Configs.i18n) Configs.i18n[type] = new Map(Configs.i18n[type]);
    Console.info("✅ Set Environment Variables");
    return { Settings, Caches, Configs };

    function string2array(path) {
        const setting = Lodash.get(Settings, path);
        if (!Array.isArray(setting)) Lodash.set(Settings, path, setting ? [setting] : []);
    }
}

/***************** Processing *****************/
async function Response($request, $response) {
    // 解构URL
    const url = new URL($request.url);
    Console.info(`url: ${url.toJSON()}`);
    // 获取连接参数
    const PATHs = url.pathname.split("/").filter(Boolean);
    Console.info(`PATHs: ${PATHs}`);
    // 解析格式
    const FORMAT = ($response.headers?.["Content-Type"] ?? $response.headers?.["content-type"])?.split(";")?.[0];
    Console.info(`FORMAT: ${FORMAT}`);
    /**
     * 设置
     * @type {{Settings: import('./types').Settings}}
     */
    const { Settings, Caches, Configs } = setENV("iRingo", "WeatherKit", database);
    Console.logLevel = Settings.LogLevel;
    const isWeatherKit = url.hostname === "weatherkit.apple.com";
    switch (FORMAT) {
        case "text/json":
        case "application/json": {
            if (isWeatherKit && url.pathname.startsWith("/api/v3/weather/")) {
                await processWeather($response, parseWeatherKitURL(url), "json", Settings, Caches, Configs);
                break;
            }
            let body = JSON.parse($response.body);
            if (isWeatherKit && url.pathname.startsWith("/api/v1/availability/")) body = mergeWeatherKitAvailability(body, Configs?.Availability?.v2);
            $response.body = JSON.stringify(body);
            break;
        }
        case "application/vnd.apple.flatbuffer":
        case "application/protobuf":
        case "application/x-protobuf":
        case "application/vnd.google.protobuf":
        case "application/grpc":
        case "application/grpc+proto":
        case "application/octet-stream": {
            $response.body = $response.bodyBytes ? new Uint8Array($response.bodyBytes) : ($response.body ?? new Uint8Array());
            if (isWeatherKit && FORMAT === "application/vnd.apple.flatbuffer" && /^\/api\/v[23]\/weather\//.test(url.pathname)) {
                await processWeather($response, parseWeatherKitURL(url), "flatbuffer", Settings, Caches, Configs);
            }
            break;
        }
    }
    return $response;
}

async function processWeather(response, parameters, format, Settings, Caches, Configs) {
    const { version } = parameters;
    const products = database.WeatherKit.Settings.DataSets;
    const requested = parameters.dataSets.filter(name => Settings.DataSets.includes(name)).map(name => Configs.DataSets[name] ?? name);
    const dataSets = [...new Set(requested.filter(name => products.includes(name)))];
    if (!dataSets.length) return;

    let body, processor, buffer, matchEnum;
    const failed = new Set();
    const label = `WeatherKit.api.${version}.weather`;
    Console.info(label, format);
    switch (format) {
        case "json": {
            if (response.status !== 200) return;
            try {
                const text = response.bodyBytes ? new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(response.bodyBytes)) : response.body;
                if (typeof text !== "string" || text.length > 4 * 1024 * 1024) return;
                body = JSON.parse(text);
            } catch (error) {
                Console.warn(label, `preserved invalid JSON: ${error.name}`);
                return;
            }
            if (!body || typeof body !== "object" || Array.isArray(body)) return;
            break;
        }
        case "flatbuffer": {
            processor = WeatherKit.getProcessor(version);
            buffer = new ByteBuffer(response.body);
            const { json, failures } = processor.decodeWithReport(buffer, dataSets);
            body = json;
            for (const failure of failures) failed.add(failure.name);
            if (Settings.LogLevel === "DEBUG" || Settings.LogLevel === "ALL") {
                matchEnum = new MatchEnum(body, version);
                await matchEnum.init();
            }
            break;
        }
    }

    const providerParameters = { ...parameters, format, weatherKitLanguage: body.weatherAlerts?.metadata?.language };
    const enviroments = {
        version,
        colorfulClouds: new ColorfulClouds(providerParameters, Settings?.API?.ColorfulClouds?.Token || "Y2FpeXVuX25vdGlmeQ=="),
        qWeather: new QWeather(providerParameters, Settings?.API?.QWeather?.Token || "bdd98ec1d87747f3a2e8b1741a5af796", Settings?.API?.QWeather?.Host),
        waqi: new WAQI(providerParameters, Settings?.API?.WAQI?.Token),
        country: parameters.country,
    };
    const patch = await InjectWeatherKit(body, dataSets, Settings, Caches, enviroments, failed, matchEnum);
    if (!Object.keys(patch).length) return;

    switch (format) {
        case "json":
            response.body = JSON.stringify({ ...body, ...patch });
            for (const key of Object.keys(response.headers)) {
                if (["content-length", "content-encoding", "etag", "last-modified", "content-md5", "digest", "cache-control"].includes(key.toLowerCase())) delete response.headers[key];
            }
            response.headers["Cache-Control"] = "no-store";
            response.bodyBytes = undefined;
            break;
        case "flatbuffer":
            response.body = processor.encode(buffer, patch);
            break;
    }
}

/**
 * 并行注入天气数据，JSON 与 FlatBuffer 共用同一套写回规则。
 * @param {object} body - Apple 原始天气数据
 * @param {string[]} dataSets - 请求且允许注入的数据集
 * @param {import('../types').Settings} Settings - 设置对象
 * @param {object} Caches - 缓存对象
 * @param {object} enviroments - 各数据源实例与定位信息
 * @param {Set<string>} failed - FlatBuffer 读取或解码失败的产品
 * @param {MatchEnum} [matchEnum] - FlatBuffer 调试时使用的枚举对照
 * @returns {Promise<object>} 可用且有变化的天气产品
 */
async function InjectWeatherKit(body, dataSets, Settings, Caches, enviroments, failed, matchEnum) {
    const updates = await Promise.all(
        dataSets.map(async dataSet => {
            if (failed.has(dataSet)) return {};
            try {
                // 预报和预警会原地合并。只复制当前产品，保留原值用于比较和失败时透传。
                // Forecasts and alerts merge in place. Copy only this product and keep Apple's original for comparison.
                const original = JSON.stringify(body[dataSet]);
                const product = original === undefined ? undefined : JSON.parse(original);
                const patch = {};
                switch (dataSet) {
                    case "airQuality": {
                        matchEnum?.airQuality();
                        patch.airQuality = await InjectAirQuality(product, Settings, Caches, enviroments);
                        break;
                    }
                    case "currentWeather": {
                        matchEnum?.weatherCondition();
                        matchEnum?.pressureTrend();
                        patch.currentWeather = await InjectCurrentWeather(product, Settings, enviroments);
                        break;
                    }
                    case "forecastDaily": {
                        patch.forecastDaily = await InjectForecastDaily(product, Settings, enviroments);
                        break;
                    }
                    case "forecastHourly": {
                        patch.forecastHourly = await InjectForecastHourly(product, Settings, enviroments);
                        break;
                    }
                    case "forecastNextHour": {
                        Console.debug(`body.forecastNextHour: ${original}`);
                        matchEnum?.conditionType();
                        matchEnum?.forecastToken();
                        patch.forecastNextHour = await InjectForecastNextHour(product, Settings, enviroments);
                        break;
                    }
                    case "weatherAlerts": {
                        matchEnum?.severity();
                        matchEnum?.significanceType();
                        matchEnum?.urgency();
                        matchEnum?.certainty();
                        matchEnum?.importanceType();
                        matchEnum?.responseType();
                        patch.weatherAlerts = await InjectWeatherAlerts(product, Settings, enviroments);
                        break;
                    }
                }

                const result = patch[dataSet];
                if (result?.metadata && result.metadata.temporarilyUnavailable !== true && JSON.stringify(result) !== original) return patch;
            } catch (error) {
                // 单个产品失败时保留原始数据，其余产品仍可写回。
                // Preserve a failed product without discarding successful updates.
                Console.warn("InjectWeatherKit", `preserved ${dataSet}: ${error?.name ?? "Error"}`);
            }
            return {};
        }),
    );
    return Object.assign({}, ...updates);
}

/**
 * 注入当前天气数据
 * @param {any} currentWeather - 当前天气数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 注入后的当前天气数据
 */
async function InjectCurrentWeather(currentWeather, Settings, enviroments) {
    Console.info("☑️ InjectCurrentWeather");
    if (!Settings?.Weather?.Replace?.includes(enviroments.country)) {
        Console.warn("InjectCurrentWeather", `Unreplaced country: ${enviroments.country}`);
        Console.info("✅ InjectCurrentWeather");
        return currentWeather;
    }
    let newCurrentWeather;
    switch (Settings?.Weather?.Provider) {
        case "WeatherKit":
        default:
            break;
        case "QWeather": {
            newCurrentWeather = await enviroments.qWeather.WeatherNow();
            break;
        }
        case "ColorfulClouds": {
            newCurrentWeather = await enviroments.colorfulClouds.CurrentWeather();
            break;
        }
    }
    if (newCurrentWeather?.metadata) {
        newCurrentWeather.metadata = { ...currentWeather?.metadata, ...newCurrentWeather.metadata };
        currentWeather = { ...currentWeather, ...newCurrentWeather };
        currentWeather.metadata.providerLogo ||= providerNameToLogo(currentWeather.metadata.providerName, enviroments.version);
        //Console.debug(`currentWeather: ${JSON.stringify(currentWeather, null, 2)}`);
    }
    Console.info("✅ InjectCurrentWeather");
    return currentWeather;
}

/**
 * 注入每日天气预报数据
 * @param {any} forecastDaily - 每日预报数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 注入后的每日预报数据
 */
async function InjectForecastDaily(forecastDaily, Settings, enviroments) {
    Console.info("☑️ InjectForecastDaily");
    if (!Settings?.Weather?.Replace?.includes(enviroments.country)) {
        Console.warn("InjectForecastDaily", `Unreplaced country: ${enviroments.country}`);
        Console.info("✅ InjectForecastDaily");
        return forecastDaily;
    }
    let newForecastDaily;
    switch (Settings?.Weather?.Provider) {
        case "WeatherKit":
        default:
            break;
        case "QWeather": {
            newForecastDaily = await enviroments.qWeather.Daily();
            break;
        }
        case "ColorfulClouds": {
            const dailysteps = forecastDaily?.days?.length || 11;
            const begin = forecastDaily?.days?.[0]?.forecastStart;
            //Console.debug(`dailysteps: ${dailysteps}, begin: ${begin}`);
            newForecastDaily = await enviroments.colorfulClouds.Daily(dailysteps, begin);
            break;
        }
    }
    if (newForecastDaily?.metadata) {
        forecastDaily.metadata = { ...forecastDaily?.metadata, ...newForecastDaily.metadata };
        Weather.mergeForecast(forecastDaily?.days, newForecastDaily?.days);
        forecastDaily.metadata.providerLogo ||= providerNameToLogo(forecastDaily.metadata.providerName, enviroments.version);
        //Console.debug(`forecastDaily: ${JSON.stringify(forecastDaily, null, 2)}`);
    }
    Console.info("✅ InjectForecastDaily");
    return forecastDaily;
}

/**
 * 注入小时天气预报数据
 * @param {any} forecastHourly - 小时预报数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 注入后的小时预报数据
 */
async function InjectForecastHourly(forecastHourly, Settings, enviroments) {
    Console.info("☑️ InjectForecastHourly");
    if (!Settings?.Weather?.Replace?.includes(enviroments.country)) {
        Console.warn("InjectForecastHourly", `Unreplaced country: ${enviroments.country}`);
        Console.info("✅ InjectForecastHourly");
        return forecastHourly;
    }
    let newForecastHourly;
    switch (Settings?.Weather?.Provider) {
        case "WeatherKit":
        default:
            break;
        case "QWeather": {
            newForecastHourly = await enviroments.qWeather.Hourly();
            break;
        }
        case "ColorfulClouds": {
            const hourlysteps = forecastHourly?.hours?.length || 273;
            const begin = forecastHourly?.hours?.[0]?.forecastStart;
            //Console.debug(`hourlysteps: ${hourlysteps}, begin: ${begin}`);
            newForecastHourly = await enviroments.colorfulClouds.ForecastHourly(hourlysteps, begin);
            break;
        }
    }
    if (newForecastHourly?.metadata) {
        forecastHourly.metadata = { ...forecastHourly?.metadata, ...newForecastHourly.metadata };
        forecastHourly.hours = Weather.mergeForecast(forecastHourly?.hours, newForecastHourly?.hours);
        forecastHourly.metadata.providerLogo ||= providerNameToLogo(forecastHourly.metadata.providerName, enviroments.version);
        //Console.debug(`forecastHourly: ${JSON.stringify(forecastHourly, null, 2)}`);
    }
    Console.info("✅ InjectForecastHourly");
    return forecastHourly;
}

/**
 * 注入下一小时天气预报数据
 * @param {any} forecastNextHour - 下一小时预报数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 注入后的下一小时预报数据
 */
async function InjectForecastNextHour(forecastNextHour, Settings, enviroments) {
    Console.info("☑️ InjectForecastNextHour");

    if (forecastNextHour) {
        Console.info("✅ InjectForecastNextHour");
        return forecastNextHour;
    }

    let newForecastNextHour;
    switch (Settings?.NextHour?.Provider) {
        case "WeatherKit":
            break;
        case "QWeather": {
            newForecastNextHour = await enviroments.qWeather.Minutely();
            break;
        }
        case "ColorfulClouds":
        default: {
            newForecastNextHour = await enviroments.colorfulClouds.Minutely();
            break;
        }
    }
    if (newForecastNextHour?.metadata) {
        newForecastNextHour.metadata = { ...forecastNextHour?.metadata, ...newForecastNextHour.metadata };
        forecastNextHour = { ...forecastNextHour, ...newForecastNextHour };
        forecastNextHour.metadata.providerLogo ||= providerNameToLogo(forecastNextHour.metadata.providerName, enviroments.version);
        Console.debug(`forecastNextHour: ${JSON.stringify(forecastNextHour, null, 2)}`);
    }
    Console.info("✅ InjectForecastNextHour");
    return forecastNextHour;
}

/**
 * 补全预警数据
 * @param {any} weatherAlerts - 预警集合数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 补全后的预警集合数据
 */
async function InjectWeatherAlerts(weatherAlerts, Settings, enviroments) {
    Console.info("☑️ InjectWeatherAlerts");
    // 仅在已有集合上合并；无集合时不创建，直接返回 / Merge only onto an existing collection; never create one.
    if (!weatherAlerts) return weatherAlerts;
    const isNationalWarningCenter = ["国家预警信息发布中心", "國家預警信息發布中心", "National Early Warning Center"].includes(weatherAlerts?.metadata?.providerName);
    let newWeatherAlerts;
    switch (Settings?.WeatherAlerts?.Provider) {
        case "WeatherKit": {
            break;
        }
        case "ColorfulClouds": {
            if (isNationalWarningCenter) newWeatherAlerts = await enviroments.colorfulClouds.WeatherAlert();
            break;
        }
        case "QWeather": {
            if (isNationalWarningCenter) newWeatherAlerts = await enviroments.qWeather.WeatherAlert();
            break;
        }
        case "QWeatherWeb":
        default: {
            newWeatherAlerts = await enviroments.qWeather.WeatherAlertWeb(weatherAlerts?.detailsUrl);
            break;
        }
    }
    if (newWeatherAlerts?.metadata) {
        weatherAlerts.metadata = { ...weatherAlerts?.metadata, ...newWeatherAlerts.metadata };
        weatherAlerts.detailsUrl = newWeatherAlerts.detailsUrl ?? weatherAlerts.detailsUrl;
        weatherAlerts.alerts = WeatherAlerts.mergeAlerts(weatherAlerts?.alerts, newWeatherAlerts?.alerts);
        weatherAlerts.metadata.providerLogo ||= providerNameToLogo(weatherAlerts.metadata.providerName, enviroments.version);
    }
    Console.info("✅ InjectWeatherAlerts");
    return weatherAlerts;
}

/**
 * 注入并合并空气质量数据（污染物、指数、昨日对比）
 * @param {any} airQuality - WeatherKit 原始空气质量对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} Caches - 缓存对象
 * @param {any} enviroments - 各数据源实例与定位信息
 * @returns {Promise<any>} 合并后的空气质量对象
 */
async function InjectAirQuality(airQuality, Settings, Caches, enviroments) {
    // Step1. 修复污染物单位（Apple 原始产品入口，CO 误标场景按 PR #107 幂等处理）
    // Step 1. Fix pollutant units.
    airQuality = AirQuality.FixPollutantsUnits(airQuality, { appleProduct: true });

    // Step2. 判断原始污染物是否为空，并在需要时注入污染物数据
    const isPollutantEmpty = !Array.isArray(airQuality?.pollutants) || airQuality.pollutants.length === 0;
    const injectedPollutants = isPollutantEmpty ? await InjectPollutants(Settings, enviroments) : airQuality;
    const needPollutants = isPollutantEmpty && !!(injectedPollutants?.metadata && !injectedPollutants.metadata.temporarilyUnavailable);

    // Step3. 根据污染物补齐情况与替换配置，决定是否注入 AQI 指数
    const needInjectIndex = needPollutants || Settings?.AirQuality?.Current?.Index?.Replace?.some(scaleName => AirQuality.ScaleMatches(airQuality?.scale, scaleName));
    const injectedIndex = needInjectIndex ? await InjectIndex(injectedPollutants, Settings, enviroments) : injectedPollutants;

    // Step4. 计算昨日对比是否需要重算；若未知则注入昨日对比结果
    const weatherKitComparison = airQuality?.previousDayComparison ?? AirQuality.Config.CompareCategoryIndexes.UNKNOWN;
    const previousDayComparison = needInjectIndex && Settings?.AirQuality?.Comparison?.ReplaceWhenCurrentChange ? AirQuality.Config.CompareCategoryIndexes.UNKNOWN : weatherKitComparison;
    const needInjectComparison = previousDayComparison === AirQuality.Config.CompareCategoryIndexes.UNKNOWN;
    const currentIndexProvider = needInjectIndex ? Settings?.AirQuality?.Current?.Index?.Provider : "WeatherKit";
    const injectedComparison = needInjectComparison ? await InjectComparison(injectedIndex, currentIndexProvider, Settings, Caches, enviroments) : { ...injectedIndex, previousDayComparison: weatherKitComparison };

    // Step5. 收集各阶段元数据，拼接最终 providerName 展示文案
    const weatherKitMetadata = airQuality?.metadata;
    const pollutantMetadata = injectedPollutants?.metadata;
    const indexMetadata = injectedIndex?.metadata;
    const comparisonMetadata = injectedComparison?.metadata;
    const providers = [
        ...(weatherKitMetadata?.providerName && !weatherKitMetadata.temporarilyUnavailable ? [weatherKitMetadata.providerName] : []),
        ...(needPollutants && pollutantMetadata?.providerName && !pollutantMetadata.temporarilyUnavailable ? [`污染物：${pollutantMetadata.providerName}`] : []),
        ...(needInjectIndex && indexMetadata?.providerName && !indexMetadata.temporarilyUnavailable ? [`指数：${AirQuality.appendScaleToProviderName(injectedIndex, Settings)}`] : []),
        ...(needInjectComparison && comparisonMetadata?.providerName && !comparisonMetadata.temporarilyUnavailable ? [`对比昨日：\n${comparisonMetadata.providerName}`] : []),
    ];

    // Step6. 选取首个有效 provider，生成统一 logo
    const providerLogo = providerNameToLogo(weatherKitMetadata?.providerName || pollutantMetadata?.providerName || indexMetadata?.providerName || comparisonMetadata?.providerName, enviroments.version);

    // Step7. 合并输出：优先使用可用注入结果，并统一 metadata / pollutants / previousDayComparison
    airQuality = {
        ...airQuality,
        ...(injectedIndex?.metadata && !injectedIndex.metadata.temporarilyUnavailable ? injectedIndex : {}),
        metadata: {
            ...(airQuality?.metadata ? airQuality.metadata : injectedPollutants?.metadata),
            providerName: providers.join("\n"),
            ...(providerLogo ? { providerLogo } : {}),
        },
        pollutants: AirQuality.ConvertPollutants(airQuality, injectedPollutants, needInjectIndex, injectedIndex, Settings) ?? [],
        previousDayComparison: injectedComparison?.previousDayComparison ?? AirQuality.Config.CompareCategoryIndexes.UNKNOWN,
    };
    Console.debug(`airQuality: ${JSON.stringify(airQuality, null, 2)}`);
    return airQuality;
}

async function InjectPollutants(Settings, enviroments) {
    Console.info("☑️ InjectPollutants");

    switch (Settings?.AirQuality?.Current?.Pollutants?.Provider) {
        case "QWeather": {
            const currentAirQuality = await enviroments.qWeather.CurrentAirQuality();
            Console.info("✅ InjectPollutants");
            return currentAirQuality;
        }
        case "ColorfulClouds":
        default: {
            const currentAirQuality = await enviroments.colorfulClouds.CurrentAirQuality();
            Console.info("✅ InjectPollutants");
            return currentAirQuality;
        }
    }
}

/**
 * 注入空气质量数据
 * @param {any} airQuality - 空气质量数据对象
 * @param {import('./types').Settings} Settings - 设置对象
 * @param {any} enviroments - 环境变量
 * @returns {Promise<any>} 注入后的空气质量数据
 */
async function InjectIndex(airQuality, Settings, enviroments) {
    Console.info("☑️ InjectIndex");

    switch (Settings?.AirQuality?.Current?.Index?.Provider) {
        case "QWeather": {
            const currentAirQuality = await enviroments.qWeather.CurrentAirQuality(Settings.AirQuality.Current.Index.ForceCNPrimaryPollutants);
            Console.info("✅ InjectIndex");
            return currentAirQuality;
        }
        case "ColorfulCloudsUS":
        case "ColorfulCloudsCN": {
            const currentAirQuality = await enviroments.colorfulClouds.CurrentAirQuality(Settings.AirQuality.Current.Index.Provider === "ColorfulCloudsUS", Settings.AirQuality.Current.Index.ForceCNPrimaryPollutants);
            Console.info("✅ InjectIndex");
            return currentAirQuality;
        }
        case "Calculate":
        default: {
            const currentAirQuality = AirQuality.Pollutants2AQI(airQuality, Settings);
            Console.info("✅ InjectIndex");
            return currentAirQuality;
        }
        // TODO
        case "WAQI": {
            if (Settings?.API?.WAQI?.Token) {
                return await enviroments.waqi.AQI2();
            } else {
                const Nearest = await enviroments.waqi.Nearest();
                const Token = await enviroments.waqi.Token(Nearest?.metadata?.stationId);
                //Caches.WAQI.set(stationId, Token);
                const aqi = await enviroments.waqi.AQI(Nearest?.metadata?.stationId, Token);

                return {
                    metadata: { ...Nearest?.metadata, ...aqi?.metadata },
                    ...Nearest,
                    ...aqi,
                };
            }
        }
    }
}

async function InjectComparison(airQuality, currentIndexProvider, Settings, Caches, enviroments) {
    Console.info("☑️ InjectComparison");

    const { UNKNOWN } = AirQuality.Config.CompareCategoryIndexes;

    /**
     * HJ 633—2012
     * [环境空气质量指数（AQI）技术规定（试行）_中华人民共和国生态环境部]{@link https://www.mee.gov.cn/ywgz/fgbz/bz/bzwb/jcffbz/201203/t20120302_224166.shtml}
     */
    const isHJ6332012 = (currentIndexProvider, currentScale, Settings) => {
        Console.info("☑️ isHJ6332012", `currentIndexProvider: ${currentIndexProvider}`);

        switch (currentIndexProvider) {
            case "Calculate": {
                Console.debug(`Settings?.AirQuality?.Calculate?.Algorithm: ${Settings?.AirQuality?.Calculate?.Algorithm}`);
                const result = Settings?.AirQuality?.Calculate?.Algorithm === "WAQI_InstantCast_CN";
                Console.info("✅ isHJ6332012", result);
                return result;
            }
            case "QWeather":
            case "ColorfulCloudsCN": {
                Console.info("✅ isHJ6332012", true);
                return true;
            }
            case "WeatherKit": {
                const result = AirQuality.ScaleMatches(currentScale, AirQuality.Config.Scales.HJ6332012.weatherKitScale.name);
                Console.info("✅ isHJ6332012", result);
                return result;
            }
            default: {
                Console.info("✅ isHJ6332012", false);
                return false;
            }
        }
    };
    /**
     * EPA 454/B-18-007
     * [Technical Assistance Document for the Reporting of Daily Air Quality – the Air Quality Index (AQI)]{@link https://www.airnow.gov/sites/default/files/2020-05/aqi-technical-assistance-document-sept2018.pdf}
     */
    const isEPA454_B18007 = currentIndexProvider => {
        Console.info("☑️ isHJ6332012", `currentIndexProvider: ${currentIndexProvider}`);

        switch (currentIndexProvider) {
            case "WAQI":
            case "ColorfulCloudsUS": {
                Console.info("✅ isHJ6332012", true);
                return true;
            }
            default: {
                Console.info("✅ isHJ6332012", false);
                return false;
            }
        }
    };

    const colorfulCloudsComparison = async (useUsa, currentCategoryIndex) => {
        Console.info("☑️ colorfulCloudsComparison", `currentCategoryIndex: ${currentCategoryIndex}`);
        const yesterdayAirQuality = await enviroments.colorfulClouds.YesterdayAirQuality(useUsa);

        const getMetadata = (temporarilyUnavailable = false) => ({
            ...yesterdayAirQuality.metadata,
            providerName: `指数：${AirQuality.appendScaleToProviderName(yesterdayAirQuality)}`,
            temporarilyUnavailable,
        });

        if (!yesterdayAirQuality.metadata.temporarilyUnavailable) {
            if (currentCategoryIndex) {
                const comparisonAirQuality = {
                    ...yesterdayAirQuality,
                    metadata: getMetadata(false),
                    previousDayComparison: AirQuality.CompareCategoryIndexes(currentCategoryIndex, yesterdayAirQuality.categoryIndex),
                };
                Console.info("✅ colorfulCloudsComparison");
                return comparisonAirQuality;
            } else {
                const colorfulCloudsCurrent = await enviroments.colorfulClouds.CurrentAirQuality(useUsa);
                if (!colorfulCloudsCurrent.metadata.temporarilyUnavailable) {
                    Console.debug(`colorfulCloudsCurrent?.index: ${colorfulCloudsCurrent?.index}`);
                    const comparisonAirQuality = {
                        ...yesterdayAirQuality,
                        metadata: getMetadata(false),
                        previousDayComparison: AirQuality.CompareCategoryIndexes(colorfulCloudsCurrent.categoryIndex, yesterdayAirQuality.categoryIndex),
                    };
                    Console.info("✅ colorfulCloudsComparison");
                    return comparisonAirQuality;
                }
            }
        }

        Console.error("colorfulCloudsComparison", `无法从彩云天气获取${yesterdayAirQuality.metadata.temporarilyUnavailable ? "昨日" : "今日"}的空气质量数据`);
        return {
            ...yesterdayAirQuality,
            metadata: getMetadata(true),
            previousDayComparison: UNKNOWN,
        };
    };
    const qweatherComparison = async (currentCategoryIndex, pollutantsToAirQuality) => {
        Console.info("☑️ qweatherComparison", `currentCategoryIndex: ${currentCategoryIndex}`);
        const setQWeatherCache = qweatherCache => {
            Caches.qweather = qweatherCache;
            Storage.setItem("@iRingo.WeatherKit.Caches", { ...Caches, qweather: qweatherCache });
        };

        const locationsGrid = await QWeather.GetLocationsGrid(Caches?.qweather, setQWeatherCache);
        const { latitude, longitude } = enviroments.qWeather;
        const locationInfo = QWeather.GetLocationInfo(locationsGrid, latitude, longitude);

        const yesterdayQWeather = await enviroments.qWeather.YesterdayAirQuality(locationInfo);

        const getMetadata = (indexProvider, temporarilyUnavailable = false) => ({
            ...yesterdayQWeather.metadata,
            providerName: `污染物：和风天气，指数：${indexProvider}`,
            temporarilyUnavailable,
        });

        if (!yesterdayQWeather.metadata.temporarilyUnavailable) {
            const airQualityFromPollutants = pollutantsToAirQuality(yesterdayQWeather);
            const yesterdayAirQuality = pollutantsToAirQuality
                ? {
                      ...airQualityFromPollutants,
                      metadata: {
                          ...airQualityFromPollutants.metadata,
                          providerName: AirQuality.appendScaleToProviderName(airQualityFromPollutants, Settings),
                      },
                  }
                : {
                      ...yesterdayQWeather,
                      metadata: {
                          ...yesterdayQWeather.metadata,
                          providerName: AirQuality.appendScaleToProviderName(yesterdayQWeather),
                      },
                  };

            if (currentCategoryIndex) {
                const comparisonAirQuality = {
                    ...yesterdayQWeather,
                    metadata: getMetadata(yesterdayAirQuality.metadata.providerName, false),
                    previousDayComparison: AirQuality.CompareCategoryIndexes(currentCategoryIndex, yesterdayAirQuality.categoryIndex),
                };
                Console.info("✅ qweatherComparison");
                return comparisonAirQuality;
            } else {
                const qweatherCurrent = await enviroments.qWeather.CurrentAirQuality(locationInfo);
                if (!qweatherCurrent.metadata.temporarilyUnavailable) {
                    Console.debug(`qweatherCurrent?.index: ${qweatherCurrent?.index}`);

                    const comparisonAirQuality = {
                        ...yesterdayQWeather,
                        metadata: getMetadata(yesterdayAirQuality.metadata.providerName, false),
                        previousDayComparison: AirQuality.CompareCategoryIndexes(qweatherCurrent.categoryIndex, yesterdayAirQuality.categoryIndex),
                    };
                    Console.info("✅ qweatherComparison");
                    return comparisonAirQuality;
                }
            }
        }

        Console.error("qweatherComparison", `无法从和风天气获取${yesterdayQWeather.metadata.temporarilyUnavailable ? "昨日" : "今日"}空气质量数据`);
        return {
            ...yesterdayQWeather,
            metadata: getMetadata(yesterdayQWeather.metadata.providerName, true),
            previousDayComparison: UNKNOWN,
        };
    };

    switch (Settings?.AirQuality?.Comparison?.Yesterday?.IndexProvider) {
        case "Calculate": {
            const algorithm = AirQuality.chooseAlogrithm(airQuality, Settings);
            const PollutantsProvider = Settings?.AirQuality?.Comparison?.Yesterday?.PollutantsProvider;
            Console.debug(`Settings?.AirQuality?.Comparison?.Yesterday?.PollutantsProvider: ${PollutantsProvider}`);

            if (algorithm !== "") {
                switch (PollutantsProvider) {
                    case "QWeather":
                    default: {
                        const pollutantsToAirQuality = airQuality => AirQuality.Pollutants2AQI(airQuality, Settings, { algorithm });
                        const comparisonAirQuality = await qweatherComparison(airQuality?.categoryIndex, pollutantsToAirQuality);
                        Console.info("✅ InjectComparison");
                        return comparisonAirQuality;
                    }
                }
            }

            Console.error("InjectComparison", "不支持今日空气质量的标准");
            return { metadata: { providerName: "iRingo", temporarilyUnavailable: true }, previousDayComparison: UNKNOWN };
        }
        case "QWeather": {
            const comparisonAirQuality = await qweatherComparison(isHJ6332012(currentIndexProvider, airQuality?.scale, Settings) ? airQuality?.categoryIndex : undefined);
            Console.info("✅ InjectComparison");
            return comparisonAirQuality;
        }
        case "ColorfulCloudsCN": {
            // Use injected AQI or ColorfulClouds AQI depends on data source
            const comparisonAirQuality = colorfulCloudsComparison(false, isHJ6332012(currentIndexProvider, airQuality?.scale, Settings) ? airQuality?.categoryIndex : undefined);
            Console.info("✅ InjectComparison");
            return comparisonAirQuality;
        }
        case "ColorfulCloudsUS":
        default: {
            const comparisonAirQuality = colorfulCloudsComparison(true, isEPA454_B18007(currentIndexProvider) ? airQuality?.categoryIndex : undefined);
            Console.info("✅ InjectComparison");
            return comparisonAirQuality;
        }
    }
}

/***************** Processing *****************/
!(async () => {
    $response = await Response($request, $response);
})()
    .catch(e => Console.error(e))
    .finally(() => done($response));
