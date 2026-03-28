import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;

public class LegacyJavaServer {

    public static void main(String[] args) throws IOException {
        // Port 8081
        HttpServer server = HttpServer.create(new InetSocketAddress(8081), 0);
        
        // --- 🏙️ HELPER FOR CORS ---
        HttpHandler corsWrapper = (exchange) -> {
            String method = exchange.getRequestMethod();
            
            // 🛡️ HANDLE CORS PREFLIGHT (OPTIONS)
            if (method.equalsIgnoreCase("OPTIONS")) {
                System.out.println("🛡️ [Java] Handling CORS Preflight (OPTIONS)...");
                exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "http://localhost:5173");
                exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
                exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, X-OpenMRS-Client");
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }

            // --- 🔴 THE PROBLEM: FORCED REDIRECT ---
            if (exchange.getRequestURI().getPath().equals("/login")) {
                System.out.println("☕ [Java] Login Attempt Received! Issuing Native 302 Redirect...");
                
                // 🛑 THE BUG: Native 302 Redirect
                exchange.getResponseHeaders().set("Location", "http://localhost:8081/mfa-challenge");
                exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "http://localhost:5173"); 
                exchange.sendResponseHeaders(302, -1);
                exchange.close();
            } 
            // --- 🏚️ THE LEGACY CHALLENGE PAGE ---
            else if (exchange.getRequestURI().getPath().equals("/mfa-challenge")) {
                String response = "<html><body style='background:#f1f5f9; font-family:sans-serif; display:flex; align-items:center; justify-content:center; height:100vh; margin:0;'>" +
                    "<div style='background:white; padding:40px; border:2px solid #cbd5e1; border-radius:4px; max-width:350px; text-align:center;'>" +
                    "<div style='background:#fee2e2; border:1px solid #fecaca; color:#991b1b; padding:4px 12px; font-size:10px; font-weight:bold; border-radius:4px; display:inline-block; margin-bottom:20px;'>🚨 JAVA REDIRECT: React App Destroyed</div>" +
                    "<h1>MFA Challenge</h1>" +
                    "<p>Served by <b>LegacyJavaServer.java</b> after a 302 Redirect. Your SPA state is gone.</p>" +
                    "<form action='/mfa-verify' method='POST'><input type='text' placeholder='000000' style='width:90%; padding:10px; margin:20px 0; border:1px solid #94a3b8;' /><br>" +
                    "<button type='submit' style='background:#1e293b; color:white; padding:10px 20px; border:none; border-radius:4px; font-weight:bold; cursor:pointer;'>VALIDATE ON JAVA SERVER</button></form>" +
                    "<div style='margin-top:20px;'><a href='http://localhost:5173' style='font-size:11px; color:#2563eb; text-decoration:none;'>Restart React O3 App</a></div>" +
                    "</div></body></html>";
                
                exchange.getResponseHeaders().set("Content-Type", "text/html");
                exchange.sendResponseHeaders(200, response.length());
                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            }
            // --- 🏚️ THE LEGACY VERIFY PAGE ---
            else if (exchange.getRequestURI().getPath().equals("/mfa-verify")) {
                String response = "<html><body style='background:#f1f5f9; font-family:sans-serif; display:flex; align-items:center; justify-content:center; height:100vh; margin:0;'>" +
                    "<div style='background:white; padding:40px; border:2px solid #cbd5e1; border-radius:4px; max-width:400px; text-align:center;'>" +
                    "<h1 style='color:#15803d;'>✅ JAVA SUCCESS</h1>" +
                    "<p>Authenticated via the <b>Java Core Path</b>. The React App is still gone.</p>" +
                    "<a href='http://localhost:5173'>Return to O3 Dashboard</a>" +
                    "</div></body></html>";
                
                exchange.getResponseHeaders().set("Content-Type", "text/html");
                exchange.sendResponseHeaders(200, response.length());
                OutputStream os = exchange.getResponseBody();
                os.write(response.getBytes());
                os.close();
            }
        };

        server.createContext("/", corsWrapper);
        server.setExecutor(null); 
        System.out.println("☕ LEGACY JAVA SERVER (MIRROR) RUNNING AT http://localhost:8081");
        server.start();
    }
}
