export function clone<T>(src: T): T {
    return Object.create(<any>src);
}

enum HttpMethod {
    Get = "GET",
    Post = "POST",
    Put = "PUT",
    Delete = "DELETE",
}

type HttpRequestResponseType = XMLHttpRequestResponseType;

export default class HttpRequest {
    //Get请求
    public static HttpGet(url: string, type?: HttpRequestResponseType): Promise<any> {
        return new Promise((resovle, reject) => {
            let req = new XMLHttpRequest();
            let errInfo = `Get failed: ${url} `;
            try {
                req.open("GET", url, true);
               if (req.overrideMimeType) {
                   req.overrideMimeType('text\/plain; charset=utf-8');
               }
            } catch (error) {
                reject(error);
            }
            if (type) {
                req.responseType = type || "text";
            }
            req.onload = () => {
                if (req.readyState === 4) {
                    if (req.status === 200 || req.status === 0) {
                        switch (req.responseType) {
                            case "":
                            case "text": resovle(req.responseText); break;
                            case "json": resovle(req.response); break;
                            default: resovle(new Uint8Array(req.response)); break;
                        }
                    } else {
                        reject({ status: req.status, errorText: errInfo + "(wrong status)" });
                    }
                } else {
                    reject({ status: req.status, errorText: errInfo + "(wrong readyState)" });
                }
            }
            req.onerror = () => {
                reject({ status: req.status, errorText: errInfo + "(error)" });
            }
            req.ontimeout = () => {
                reject({ status: req.status, errorText: errInfo + "(timeout)" });
            }
            req.send(null);
        })
    }

    //Post请求
    public static HttpPost(url: string, data: any, type?: HttpRequestResponseType): Promise<any> {
        return HttpRequest.HttpResponse(HttpMethod.Post, url, type, data);
    }

    //带参数请求
    public static HttpResponse(method: HttpMethod, url: string, type?: HttpRequestResponseType, data?: any): Promise<any> {
        return new Promise((resovle, reject) => {
            let req = new XMLHttpRequest();
            let errInfo = `${method} failed: ${url} `;
            try {
                req.open(method, url, true);
                if (req.overrideMimeType) {
                    req.overrideMimeType('text\/plain; charset=utf-8');
                }
            } catch (error) {
                reject(error);
            }
            if (type) {
                req.responseType = type || "text";
            }
            req.onload = () => {
                if (req.readyState === 4) {
                    if (req.status === 200 || req.status === 0) {
                        switch (req.responseType) {
                            case "":
                            case "text": resovle(req.responseText); break;
                            case "json": resovle(req.response); break;
                            default: resovle(new Uint8Array(req.response)); break;
                        }
                    } else {
                        reject({ status: req.status, errorText: errInfo + "(wrong status)" });
                    }
                } else {
                    reject({ status: req.status, errorText: errInfo + "(wrong readyState)" });
                }
            }
            req.onerror = () => {
                reject({ status: req.status, errorText: errInfo + "(error)" });
            }
            req.ontimeout = () => {
                reject({ status: req.status, errorText: errInfo + "(timeout)" });
            }
            if (data) {
                if(type == "text"){
                    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; charset=utf-8");
                    req.send(data);
                }else{
                    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; charset=utf-8");
                    req.send(JSON.stringify(data));
                }
            } else {
                req.send(null);
            }
        })
    }
}

