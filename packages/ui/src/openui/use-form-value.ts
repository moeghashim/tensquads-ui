"use client";

import { useFormName, useIsStreaming, useSetFieldValue } from "@openuidev/react-lang";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { FieldTrackerContext } from "./form-fields.js";

export function useFormValue<T extends string | boolean>(
	name: string,
	defaultValue: T,
	componentType: string,
	preserveUserChanges = false,
) {
	const formName = useFormName();
	const setFieldValue = useSetFieldValue();
	const isStreaming = useIsStreaming();
	const tracker = useContext(FieldTrackerContext);
	const previousName = useRef(name);
	const userChanged = useRef(false);
	const [value, setValue] = useState<T>(defaultValue);
	useEffect(() => {
		if (!preserveUserChanges || !userChanged.current) {
			setValue(defaultValue);
			if (formName) setFieldValue(formName, componentType, name, defaultValue, false);
		}
	}, [formName, componentType, name, defaultValue, preserveUserChanges, setFieldValue]);
	useEffect(() => {
		if (!formName || !tracker) return;
		if (previousName.current !== name) tracker.rename(formName, previousName.current);
		previousName.current = name;
		return tracker.show(formName, name);
	}, [tracker, formName, name]);
	useEffect(() => {
		if (formName && !isStreaming) tracker?.settle(formName, name);
	}, [tracker, formName, name, isStreaming]);
	const onValueChange = useCallback(
		(next: T) => {
			userChanged.current = true;
			setValue(next);
			if (formName) setFieldValue(formName, componentType, name, next, true);
		},
		[formName, componentType, name, setFieldValue],
	);
	return { value, onValueChange, isStreaming };
}
