let enableParCoords = function(visualContainer) {
	let enabled = false;
	let lastLayout;
	let iconLabels = {};

	let iconTooltip = $('<div class="parcoords-tooltip"></div>').appendTo(document.body).hide();
	visualContainer.on("mousemove", evt => {
		let tick = document.elementsFromPoint(evt.clientX, evt.clientY).find(el => el.matches(".tick text"));
		if (!tick) return iconTooltip.hide();
		let dimEl = tick.closest("g.dimension");
		let dim = dimEl && dimEl.__data__;
		let icon = tick.textContent;
		let label = (iconLabels[dim] || {})[icon] || (iconLabels.fallback || {})[icon];
		if (!label || label == icon) return iconTooltip.hide();

		let r = tick.getBoundingClientRect();
		iconTooltip.text(label.replace(/_/g," ")).css({left: r.right + 6, top: r.top + r.height/2}).show();
	}).on("mouseleave", () => iconTooltip.hide());
	let enableVisuals = () => {
		enabled = true;
		visualContainer.show();
		updateVisuals();
	};

	let disableVisuals = () => {
		table.columns(0).search("").draw();
		enabled = false;
		visualContainer.hide();
	};

	window.addEventListener("enableVisuals",enableVisuals);
	window.addEventListener("disableVisuals",disableVisuals);

	disableVisuals();

	let updateVisuals = function() {
		if (!enabled) return;
		table.columns(0).search("");

		let rows = table.rows({"search" : "applied"})[0];
		let rowsData = rows.map(rowIdx => {
			d = table.row(rowIdx).data();
			d.idx = rowIdx;
			return d;
		});


		let ValueToIcon = {
			"TUI":"🎲",
			"UI":"🖥",
			"IOT":"📟",
			"AMI":"🧠",
			"ADAIS":"🎁",
			"AS":"🔮",


			"VISUAL":"👓",
			"AUDIO":"🎧",
			"TASTE":"👅",
			"HEAT":"🔥",
			"SHAPE":"🐡",
			"SMELL":"👃",
			"POS":"🎈",
			"HAPTIC":"🖐",

			"WORKPLACE":"💼",
			"MEDICAL":"🩺",
			"HEALTH":"🌡",
			"TRAVEL":"🗿",

			"BEHAVIOURAL_CHANGE":"🚬",

			"ART":"🖼",
			"MOTOR":"⚙️",
			"USECASE":"📕",
			"DEFTAX":"🏷",
			"NOTIFICATION":"⏰",
			"GROUP":"👯",
			"CONCEPT":"📝",
			"EVAL":"📊",
			"PARTNERSHIP":"🧑‍🤝‍🧑",
			"EVENTS":"🎟",
			"FAMILY":"👨‍👩‍👦",
			"HOME":"🏠",
			"PERSONAL":"🧬",
			"HOUSEHOLD":"🏠",
			"DEV":"🏗",
			"PROTOTYPE":"🛴",
			"SPEAKER":"🔈",
			"FOOD":"🥐",
			"NUTRITION":"🥝",
			"EXERCISE":"💪",
			"EDUCATION":"👩‍🎓",
			"TRAVEL":"✈",
			"USER":"🙋‍♀️",
			"CONTINUOUS":"♾",
			"TRANSPORT":"🚗",
			"MAKE_AWARE":"🛎",
			"RESOURCES":"🚰",
			"LED":"🚥",
			"ENVIRONMENT":"🌍",
			"SPORT":"⚽",
			"URBAN":"🏬",
			"SOCIAL":"💬",
			"SAFETY":"🧯",
			"LOW":"⏳",
			"MEDIUM":"⌚️",
			"HIGH":"📱",
			"ASSISTED_LIVING":"👵🏼",
			"ROBOT":"🤖",
			"ARTIFICIAL":"👽",
			"FAMILIAR":"🧸",
			"AIRMOVE":"🌪",
			"ASSOCIATED":"🌂",
			"SHOPPING":"🛒",
			"OTHER":"❓",
			"NA":"❌",
			"INCREASE_AWARENESS":"😇",
			"AID_IN_ACTIVITY":"🔧",
			"PUBLIC":"🚏",
			"PROJECTION":"📽",
			"SCREEN":"📺",

			"IN_SITU":"💉",
			"IN_LAB":"🧫",
			"IN_PRESENTATION":"📈",

			"WOZ":" 🎎",

			"USERS":"👶",
			"EXPERTS":"👩‍🎓",

			"NO":"❌",
			"YES":"✅",

			"HOURS":"⏱",
			"WEEKS":"📅",
			"MONTHS":"⏳",
			"DAYS":"☀️",
			"UNSTATED":"🤷",
			"INTERRUPT":"🚨",
			"AUGMENTATION":"➕",
			"ARCHITECTURE":"🏛"

		};

		let dims = columns.filter(col => {
			if ([
			"META.SCOPE",
			"META.GOAL",
			"META.TOPIC",
			"META.SETTING",
			"OUTPUT.MODALITY",
			"OUTPUT.SIMILARITY",
			"OUTPUT.TECH",
			"OUTPUT.ACCESS",
			"EVAL.HAS_EVALUATION",
			"EVAL.SAMPLE_SIZE",
			"EVAL.TIME_PERIOD",
			"EVAL.SETTING",
			"EVAL.STUDY_GROUP"].includes(col.data)) return true;
		});


		let processMultiValues = function(rowsData,counter = 0) {
			console.log("processMultiValues",counter);
			let multiValues = false;
			let newRowsData = {};

			Object.entries(rowsData).forEach(([idx,rowDatas]) => {
				rowDatas.forEach(rowData => {
					let r = {idx,dbId:rowData.dbId};
					let rowHasMultiValues = false;
					dims.forEach(col => {
						let name = col.data;

						let values = rowData[name] || "";

						values = values.trim();

						if (!rowHasMultiValues && values && values.indexOf(",") > -1) {
							rowHasMultiValues = true;
							let sameIdxs = [rowData];
							sameIdxs.forEach(sameIdx => {
								values.trim().split(",").filter(x => !!x).forEach((value,i) => {
									let clone = _.clone(sameIdx);
									value = value.trim();
									clone[name] = values[value] || value;
									newRowsData[idx] = newRowsData[idx] || [];
									newRowsData[idx].push(clone);
								});
							});
						} else {
							r[name] = ValueToIcon[values] || values;
						}
					});
					if (!rowHasMultiValues) {
						newRowsData[idx] = newRowsData[idx] || [];
						newRowsData[idx].push(r);
					}
					multiValues = multiValues || rowHasMultiValues;
				});
			});

			if (multiValues && counter < 1000) {
				return processMultiValues(newRowsData,counter+1);
			} else {
				if (counter >= 1000) {
					console.log("Stopped too many loops")
				}
				return newRowsData;
			}
		}

		//

		rowsData = rowsData.map(rowData => {
			let r = {idx:rowData.idx,dbId:rowData.DB.ID};
			dims.forEach(col => {
				let name = col.data;
				let [mainField,subField] = name.split(".");
				let values = rowData[mainField][subField];
				if (values === undefined) {
					console.log(name,mainField,subField,rowData[mainField]);
					//debugger;
				}
				if (typeof values == "string") values = values.replace(/\[NA\]/g,"NA");
				if (name == "EVAL.SAMPLE_SIZE" && values) {
					let n = parseInt(values);
					values = isNaN(n) ? "" : n <= 5 ? "1-5" : n <= 10 ? "6-10" : n <= 20 ? "11-20" : n <= 50 ? "21-50" : n <= 100 ? "51-100" : ">100";
				}
				r[name] = values;
			});
			return r;
		});

		rowsData = processMultiValues(rowsData.reduce((acc,cur) => {acc[cur.idx] = [cur]; return acc;},{}));

		let allRowData = _.flatten(Object.values(rowsData));
		visualContainer.empty();
		lastLayout = visualContainer.width() + "x" + window.devicePixelRatio;
		if (allRowData.length) {


			let dimensions = {};
			let hideAxes = ["idx","dbId","META.Name","alpha"];

			dims.forEach(col => {
				let allUniqData = _.uniq(allRowData.map(d => d[col.data])).sort();
				if (allUniqData.length == 0 || (allUniqData.length == 1 && allUniqData[0] == "")) {
					hideAxes.push(col.data);
					return;
				}

				let tickValues;
				if (col.editable) {
					if (_.isArray(col.editable)) {
						tickValues = col.editable;
					} else {
						if (_.isObject(col.editable)) {
							tickValues = Object.keys(col.editable)
						}
					}

					if (tickValues) {
						tickValues = tickValues.map(tv => ValueToIcon[tv] || tv);
					}
				}

				if (col.data == "EVAL.SAMPLE_SIZE") tickValues = ["1-5","6-10","11-20","21-50","51-100",">100"];
				if (!tickValues) {
					tickValues = allUniqData.sort((a,b) => {
						let aInt = parseInt(a).toString() == a;
						let bInt = parseInt(b).toString() == b;
						if (aInt && bInt) {
							return parseInt(a) - parseInt(b);
						}
						return a.localeCompare(b);
					});
				}

				tickValues = tickValues.filter(v => v !== "" && allUniqData.includes(v));



				dimensions[col.data] = {
					title: toCamelCase(col.data.split(".")[1].replace(/_/g," ")),
					type: "string",
					tickValues
				}
				//console.log(col,col.data,allUniqData,tickValues);
			});
			//console.log(dimensions);

			let hashes = {};
			allRowData = allRowData.filter(x => {
				let hash = JSON.stringify(x);
				if (hashes[hash]) return;
				hashes[hash] = true;
				return true;
			});

			let linesPerPaper = _.countBy(allRowData, "idx");
			allRowData.forEach(d => {
				dims.forEach(col => { if (d[col.data] === "") d[col.data] = undefined; });
				d.alpha = 1/linesPerPaper[d.idx];
			});

			window.parplot = ParCoords({
				nullValueSeparator: "bottom",
				nullValueSeparatorPadding: {top: 40, right: 0, bottom: 8, left: 0},
				categoricalPaddingTop: 24
			})("#parCoords");

					window.parplot.data(_.shuffle(allRowData))
					.alpha(Math.min(1, Math.max(0.15, 12/Math.sqrt(allRowData.length))))
					.dimensions(dimensions)
					.hideAxis(hideAxes)
					.bundlingStrength(0.5)
					/*
					.color(d => {
						//console.log(d);
						return "rgba(50,75,180,"+0.001+")"
					})
					*/
					.smoothness(0.2)
					.margin({
						top: 40,
						left: 40,
						right: 40,
						bottom: 12
					  })
					.mode("queue")
					.render()
					.reorderable()
					.brushMode("1D-axes-multi")
					.color(d => "rgba(0,0,255," + d.alpha + ")")
					.on('brushend',(brushed,args) => {
						let dbIds = _.uniq(brushed.map(b => b.dbId));
						//console.log("brushend",dbIds,brushed,args);
						if (dbIds.length == 0) {
							//no rows left over, search for something that is not inside
							dbIds = ["THISISNOTADATABASEID"];
						}
						table.columns(0).search(dbIds.join("|"),true,false).draw();
					});
				//Per axis: icon -> "VALUE - description"
				let IconToValue = _.invert(ValueToIcon);
				window.parplot.svg.selectAll(".tick text").attr("cursor","help");
				iconLabels = {};
				dims.forEach(col => {
					let labels = {};
					let ed = col.editable;
					if (_.isArray(ed)) {
						ed.forEach(v => labels[ValueToIcon[v] || v] = v);
					} else if (_.isObject(ed)) {
						Object.entries(ed).forEach(([v,desc]) => {
							if (v[0] == "$") return;
							labels[ValueToIcon[v] || v] = (typeof desc == "string" && desc && desc.toLowerCase() != v.toLowerCase().replace(/_/g," ")) ? v + " - " + desc : v;
						});
					}
					iconLabels[col.data] = labels;
				});
				iconLabels.fallback = IconToValue;
		}
	};

	updateVisuals();
	window.addEventListener("updateVisuals",updateVisuals);

	let onResize = _.debounce(() => {
		let layout = visualContainer.width() + "x" + window.devicePixelRatio;
		if (layout === lastLayout) return;
		lastLayout = layout;
		updateVisuals();
	},300);

	$(window).on("resize",onResize);
};