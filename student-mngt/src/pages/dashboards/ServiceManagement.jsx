import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";

import { apiFetch } from "../../services/api";

function formatValue(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
}

function getErrorMessage(error) {
  const data = error?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (data && typeof data === "object") {
    const firstError = Object.values(data)[0];
    if (Array.isArray(firstError)) {
      return firstError[0];
    }
    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return error?.message || "The backend request failed.";
}

function createFormData(resource) {
  return (resource.fields || []).reduce((values, field) => {
    values[field.key] =
      field.defaultValue ??
      (field.type === "checkbox" ? false : "");
    return values;
  }, {});
}

export default function ServiceManagement({
  title,
  description,
  resources,
}) {
  const [activeResource, setActiveResource] = useState(resources[0]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState(
    createFormData(resources[0]),
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [dynamicOptions, setDynamicOptions] = useState({});

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch(activeResource.endpoint);
      setRecords(Array.isArray(data) ? data : data?.results || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [activeResource]);

  useEffect(() => {
    let active = true;

    apiFetch(activeResource.endpoint)
      .then((data) => {
        if (active) {
          setRecords(Array.isArray(data) ? data : data?.results || []);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
          setRecords([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeResource]);

  useEffect(() => {
    if (!modalOpen) {
      return undefined;
    }

    const optionFields = (activeResource.fields || []).filter(
      (field) => field.optionsEndpoint,
    );
    if (optionFields.length === 0) {
      return undefined;
    }

    let active = true;
    Promise.all(
      optionFields.map(async (field) => {
        const [data, lookupData] = await Promise.all([
          apiFetch(field.optionsEndpoint),
          field.optionsLookupEndpoint
            ? apiFetch(field.optionsLookupEndpoint)
            : Promise.resolve(null),
        ]);
        const records = (Array.isArray(data) ? data : data?.results || [])
          .filter(
            (record) =>
              !field.optionsRole || record.role === field.optionsRole,
          );
        const lookupRecords = Array.isArray(lookupData)
          ? lookupData
          : lookupData?.results || [];
        const lookupByKey = new Map(
          lookupRecords
            .filter(
              (record) =>
                !field.optionsLookupRole ||
                record.role === field.optionsLookupRole,
            )
            .map((record) => [
              String(record[field.optionsLookupKey || "id"]),
              record,
            ]),
        );

        return [
          field.key,
          records.map((record) => {
            const labelRecord = field.optionsLookupEndpoint
              ? lookupByKey.get(
                  String(record[field.optionsLookupMatchKey]),
                ) || record
              : record;
            const labelKey = field.optionsLookupEndpoint
              ? field.optionsLookupLabelKey
              : field.optionLabelKey;
            const secondaryKey = field.optionsLookupEndpoint
              ? field.optionsLookupSecondaryKey
              : field.optionSecondaryKey;
            return {
              value: record[field.optionValueKey || "id"],
              label: [
                labelRecord[labelKey || "name"] ||
                  record[field.optionLabelKey],
                (secondaryKey ? labelRecord[secondaryKey] : "") ||
                  (field.optionSecondaryKey
                    ? record[field.optionSecondaryKey]
                    : ""),
              ]
                .filter(Boolean)
                .join(" · "),
              record,
            };
          }),
        ];
      }),
    )
      .then((entries) => {
        if (active) {
          setDynamicOptions(Object.fromEntries(entries));
        }
      })
      .catch((requestError) => {
        if (active) {
          setFormError(
            getErrorMessage(requestError) ||
              "Unable to load form options from the backend.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [activeResource, modalOpen]);

  const selectResource = (resource) => {
    setActiveResource(resource);
    setLoading(true);
    setError("");
    setModalOpen(false);
    setDynamicOptions({});
  };

  const openCreate = () => {
    setEditingRecord(null);
    setFormData(createFormData(activeResource));
    setFormError("");
    setDynamicOptions({});
    setModalOpen(true);
  };

  const openEdit = (record) => {
    const nextData = {};

    (activeResource.fields || []).forEach((field) => {
      nextData[field.key] =
        field.type === "password"
          ? ""
          : record[field.key] ?? field.defaultValue ?? "";
    });

    setEditingRecord(record);
    setFormData(nextData);
    setFormError("");
    setDynamicOptions({});
    setModalOpen(true);
  };

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;
    const field = (activeResource.fields || []).find(
      (item) => item.key === name,
    );
    const selectedOption = (dynamicOptions[name] || []).find(
      (option) => String(option.value) === value,
    );
    setFormData((current) => {
      const next = {
        ...current,
        [name]: type === "checkbox" ? checked : value,
      };
      if (field?.syncField && selectedOption && field.syncOptionKey) {
        next[field.syncField] =
          selectedOption.record[field.syncOptionKey] || "";
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    const body = { ...formData };
    (activeResource.fields || []).forEach((field) => {
      if (
        field.type === "password" &&
        editingRecord &&
        body[field.key] === ""
      ) {
        delete body[field.key];
      }

      if (
        field.type !== "checkbox" &&
        body[field.key] === "" &&
        !field.required &&
        !field.requiredOnCreate
      ) {
        delete body[field.key];
      }
    });

    try {
      if (editingRecord) {
        await apiFetch(
          `${activeResource.endpoint}${editingRecord.id}/`,
          {
            method: "PATCH",
            body,
          },
        );
      } else {
        await apiFetch(activeResource.endpoint, {
          method: "POST",
          body,
        });
      }

      setModalOpen(false);
      await loadRecords();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Delete this ${activeResource.label.toLowerCase()} record?`,
    );
    if (!confirmed) {
      return;
    }

    setError("");
    try {
      await apiFetch(`${activeResource.endpoint}${record.id}/`, {
        method: "DELETE",
      });
      await loadRecords();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const renderField = (field) => {
    const commonProps = {
      id: field.key,
      name: field.key,
      value: formData[field.key] ?? "",
      onChange: handleFormChange,
      required:
        field.required ||
        (field.requiredOnCreate && !editingRecord),
      className:
        "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100",
    };

    if (field.type === "select") {
      const options = dynamicOptions[field.key] || field.options || [];
      return (
        <select {...commonProps}>
          <option value="">
            {options.length === 0
              ? field.optionsEmptyText || `No ${field.label.toLowerCase()} options available`
              : `Select ${field.label}`}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "textarea") {
      return <textarea {...commonProps} rows={3} />;
    }

    if (field.type === "checkbox") {
      return (
        <input
          id={field.key}
          name={field.key}
          type="checkbox"
          checked={Boolean(formData[field.key])}
          onChange={handleFormChange}
          className="h-4 w-4 accent-amber-500"
        />
      );
    }

    return (
      <input
        {...commonProps}
        type={field.type || "text"}
        step={field.step}
        placeholder={field.placeholder}
        readOnly={field.readOnly}
        disabled={field.disabled}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
            Backend Services
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#0B1F3A]">{title}</h2>
          <p className="mt-2 text-sm text-slate-500">{description}</p>
        </div>

        <div className="flex gap-2">
          {activeResource.crud && (
            <button
              type="button"
              onClick={openCreate}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-semibold text-[#0B1F3A]"
            >
              <Plus size={17} />
              Add {activeResource.label}
            </button>
          )}
          <button
            type="button"
            onClick={loadRecords}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        {resources.map((resource) => (
          <button
            key={resource.endpoint}
            type="button"
            onClick={() => selectResource(resource)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeResource.endpoint === resource.endpoint
                ? "bg-amber-400 text-[#0B1F3A]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {resource.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-[#0B1F3A]">
            {activeResource.label}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {records.length} record{records.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                {activeResource.columns.map((column) => (
                  <th key={column.key} className="px-5 py-4">
                    {column.label}
                  </th>
                ))}
                {activeResource.crud && (
                  <th className="px-5 py-4">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50">
                  {activeResource.columns.map((column) => (
                    <td key={column.key} className="px-5 py-4 text-slate-600">
                      {formatValue(record[column.key])}
                    </td>
                  ))}
                  {activeResource.crud && (
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(record)}
                          className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(record)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {!loading && records.length === 0 && (
                <tr>
                  <td
                    colSpan={
                      activeResource.columns.length +
                      (activeResource.crud ? 1 : 0)
                    }
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No records returned by this service.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[#0B1F3A]">
                  {editingRecord ? "Edit" : "Add"} {activeResource.label}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Changes are saved directly to the backend service.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
              {(activeResource.fields || []).map((field) => (
                <label
                  key={field.key}
                  htmlFor={field.key}
                  className={`space-y-2 text-sm font-semibold text-slate-700 ${
                    field.type === "textarea" ? "sm:col-span-2" : ""
                  }`}
                >
                  <span>
                    {field.label}
                    {(field.required || field.requiredOnCreate) && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </span>
                  {renderField(field)}
                  {field.helpText && (
                    <span className="block text-xs font-normal text-slate-400">
                      {field.helpText}
                    </span>
                  )}
                </label>
              ))}

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
