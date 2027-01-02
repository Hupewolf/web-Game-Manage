// share/accountApi.js
// Gọi MockAPI tài khoản dùng chung cho các component mới (cửa hàng, ví coin).

export const API_BASE = 'https://6a53c0628547b9f7111bc89e.mockapi.io/accounts/test/testManage';

function apiFetch(url, options = {}) {
    return fetch(url, { ...options, cache: 'no-store', ...(options.signal ? {} : {signal: globalThis.AbortSignal?.timeout?.(20000)}) });
}

export async function fetchAccount(id) {
    const res = await apiFetch(`${API_BASE}/${id}`);
    if (!res.ok) {
        const error = new Error('Không tải được dữ liệu tài khoản.');
        error.status = res.status;
        throw error;
    }
    return res.json();
}

export function putAccount(id, payload) {
    return apiFetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}



export async function fetchAccounts() {
    const res = await apiFetch(API_BASE);
    if (!res.ok) throw new Error('Không tải được danh sách cư dân.');
    const accounts = await res.json();
    if (!Array.isArray(accounts)) throw new Error('Danh sách tài khoản không hợp lệ.');
    return accounts;
}
