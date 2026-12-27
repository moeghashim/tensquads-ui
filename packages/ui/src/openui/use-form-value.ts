"use client";

import { useFormName, useSetFieldValue } from "@openuidev/react-lang";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { FieldTrackerContext } from "./form-fields.js";
import { useControlsDisabled } from "./unfinished.js";

export function useFormValue<T extends string | boolean>(
	name: string,
	defaultValue: T,
	componentType: string,
	preserveUserChanges = false,
) {
	const formName = useFormName();
	const setFieldValue = useSetFieldValue();
	const disabled = useControlsDisabled();
	const tracker = useContext(FieldTrackerContext);
	const userChanged = useRef(false);
	const [value, setValue] = useState<T>(defaultValue);
	useEffect(() => {
		if (!preserveUserChanges || !userChanged.current) {
			setValue(defaultValue);
			if (formName) setFieldValue(formName, componentType, name, defaultValue, false);
		}
	}, [formName, componentType, name, defaultValue, preserveUserChanges, setFieldValue]);
	useEffect(() => {
		if (formName) return tracker?.show(formName, name);
	}, [tracker, formName, name]);
	const onValueChange = useCallback(
		(next: T) => {
			userChanged.current = true;
			setValue(next);
			if (formName) setFieldValue(formName, componentType, name, next, true);
		},
		[formName, componentType, name, setFieldValue],
	);
	return { value, onValueChange, disabled };
}
