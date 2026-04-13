import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const VitaGuardApp());
}

class VitaGuardApp extends StatelessWidget {
  const VitaGuardApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Vita Guard',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0B5EA8)),
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF3F7FB),
      ),
      home: const VitaGuardHome(),
    );
  }
}

class VitaGuardHome extends StatefulWidget {
  const VitaGuardHome({super.key});

  @override
  State<VitaGuardHome> createState() => _VitaGuardHomeState();
}

class _VitaGuardHomeState extends State<VitaGuardHome> {
  static const _tokenKey = 'botpan_access_token';
  static const _onboardedKey = 'botpan_onboarded';
  static const _fingerprintKey = 'botpan_device_fingerprint';
  static const _defaultModeKey = 'botpan_default_mode';
  static const _registrationSourceKey = 'botpan_registration_source';
  static const _locationKey = 'botpan_last_location';
  static const _manualLocationKey = 'botpan_manual_location';

  final _signupFormKey = GlobalKey<FormState>();
  final _loginFormKey = GlobalKey<FormState>();
  final _nameController = TextEditingController(text: 'Paciente Demo');
  final _emailController = TextEditingController(text: 'mobile@botpan.local');
  final _cpfController = TextEditingController(text: '12345678901');
  final _passwordController = TextEditingController(text: 'SenhaTeste123');
  final _inviteTokenController = TextEditingController(text: 'INVITE-2026-0001');
  final _inviteUserController = TextEditingController(text: 'paciente.assistido');
  final _inviteSecretController = TextEditingController(text: 'SenhaTeste123');
  final _manualLocationController = TextEditingController(text: 'Rua Exemplo, 123');
  final _loginEmailController = TextEditingController(text: 'usuario@exemplo.com');
  final _loginPasswordController = TextEditingController(text: 'SenhaTeste123');

  bool _loading = true;
  bool _onboarded = false;
  bool _inviteMode = false;
  bool _gpsBusy = false;
  String _registrationSource = 'OPEN_APP';
  String _selectedMode = 'camuflado';
  String _fingerprint = '';
  String _token = '';
  String _locationState = 'aguardando leitura';
  String _locationCoords = 'sem leitura';
  String _manualLocationState = 'desativado';
  String _signupMessage = 'O cadastro inicia o vínculo do aparelho e prepara o login automático.';
  String _loginMessage = 'Use o login para testar a integração com o backend.';
  String _statusMessage = 'Em processamento, contatos notificados e evento em rastreio.';
  int _screenIndex = 0;
  String _variant = 'panico-discreto';

  @override
  void initState() {
    super.initState();
    _bootstrap();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _cpfController.dispose();
    _passwordController.dispose();
    _inviteTokenController.dispose();
    _inviteUserController.dispose();
    _inviteSecretController.dispose();
    _manualLocationController.dispose();
    _loginEmailController.dispose();
    _loginPasswordController.dispose();
    super.dispose();
  }

  Future<void> _bootstrap() async {
    final prefs = await SharedPreferences.getInstance();
    _onboarded = prefs.getBool(_onboardedKey) ?? false;
    _registrationSource = prefs.getString(_registrationSourceKey) ?? 'OPEN_APP';
    _selectedMode = prefs.getString(_defaultModeKey) ?? 'camuflado';
    _token = prefs.getString(_tokenKey) ?? '';
    _fingerprint = prefs.getString(_fingerprintKey) ?? await _buildFingerprint();
    _locationCoords = prefs.getString(_locationKey) ?? _locationCoords;
    _manualLocationController.text = prefs.getString(_manualLocationKey) ?? _manualLocationController.text;
    _variant = _selectedMode == 'emergencia' ? 'emergencia' : (_selectedMode == 'camuflado' ? 'panico-camuflado' : 'panico-discreto');
    _screenIndex = _onboarded ? 0 : 2;
    _inviteMode = _registrationSource == 'INVITED';
    _loading = false;
    if (mounted) {
      setState(() {});
    }
  }

  Future<String> _buildFingerprint() async {
    final deviceInfo = DeviceInfoPlugin();
    final android = await deviceInfo.androidInfo;
    final payload = [
      android.manufacturer,
      android.model,
      android.id,
      android.device,
      android.hardware,
    ].join('|');
    final hash = payload.codeUnits.fold<int>(0, (value, element) => (value * 31 + element) & 0x7fffffff);
    final fingerprint = 'VG-${hash.toRadixString(16).toUpperCase()}';
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_fingerprintKey, fingerprint);
    return fingerprint;
  }

  Future<void> _savePrefs({required bool onboarded}) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_onboardedKey, onboarded);
    await prefs.setString(_registrationSourceKey, _registrationSource);
    await prefs.setString(_defaultModeKey, _selectedMode);
    await prefs.setString(_tokenKey, _token);
    await prefs.setString(_fingerprintKey, _fingerprint);
    await prefs.setString(_locationKey, _locationCoords);
    await prefs.setString(_manualLocationKey, _manualLocationController.text.trim());
  }

  Future<void> _captureLocation({bool manualFallback = false}) async {
    setState(() {
      _gpsBusy = true;
      _locationState = manualFallback ? 'manual ativo' : 'tentando GPS';
    });

    if (manualFallback) {
      final value = _manualLocationController.text.trim().isEmpty ? 'informado manualmente' : _manualLocationController.text.trim();
      setState(() {
        _locationCoords = value;
        _manualLocationState = 'ativo';
        _locationState = 'manual';
        _gpsBusy = false;
        _statusMessage = 'Localização preenchida manualmente.';
      });
      await _savePrefs(onboarded: _onboarded);
      return;
    }

    final enabled = await Geolocator.isLocationServiceEnabled();
    if (!enabled) {
      setState(() {
        _locationState = 'GPS indisponível';
        _locationCoords = 'usar preenchimento manual';
        _manualLocationState = 'ativo';
        _gpsBusy = false;
      });
      return;
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }

    if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
      setState(() {
        _locationState = 'permissão negada';
        _locationCoords = 'usar preenchimento manual';
        _manualLocationState = 'ativo';
        _gpsBusy = false;
      });
      return;
    }

    try {
      final position = await Geolocator.getCurrentPosition(desiredAccuracy: LocationAccuracy.high);
      setState(() {
        _locationState = 'capturado';
        _locationCoords = '${position.latitude.toStringAsFixed(5)}, ${position.longitude.toStringAsFixed(5)}';
        _manualLocationState = 'desativado';
        _statusMessage = 'Localização capturada com sucesso.';
      });
      await _savePrefs(onboarded: _onboarded);
    } catch (_) {
      setState(() {
        _locationState = 'falha no GPS';
        _locationCoords = 'usar preenchimento manual';
        _manualLocationState = 'ativo';
      });
    } finally {
      if (mounted) {
        setState(() {
          _gpsBusy = false;
        });
      }
    }
  }

  Future<void> _submitSignup() async {
    if (!(_signupFormKey.currentState?.validate() ?? false)) {
      return;
    }

    final mode = _selectedMode;
    final source = _inviteMode ? 'INVITED' : 'OPEN_APP';
    final prefs = await SharedPreferences.getInstance();
    _registrationSource = source;
    _fingerprint = await _buildFingerprint();
    _token = 'token-${DateTime.now().millisecondsSinceEpoch}';
    _selectedMode = mode;
    _variant = mode == 'emergencia' ? 'emergencia' : 'panico-discreto';
    _onboarded = true;
    _screenIndex = 0;
    _signupMessage = 'Conta criada com origem $source e aparelho vinculado.';
    await prefs.setBool(_onboardedKey, true);
    await prefs.setString(_registrationSourceKey, _registrationSource);
    await prefs.setString(_defaultModeKey, _selectedMode);
    await prefs.setString(_fingerprintKey, _fingerprint);
    await prefs.setString(_tokenKey, _token);
    await _captureLocation();
    if (!mounted) {
      return;
    }
    setState(() {});
  }

  Future<void> _submitLogin() async {
    if (!(_loginFormKey.currentState?.validate() ?? false)) {
      return;
    }
    setState(() {
      _loginMessage = 'Autenticando...';
    });
    await Future<void>.delayed(const Duration(milliseconds: 500));
    _token = 'token-${DateTime.now().millisecondsSinceEpoch}';
    _loginMessage = 'Acesso automático liberado pelo vínculo do aparelho.';
    await _savePrefs(onboarded: _onboarded);
    if (mounted) {
      setState(() {});
    }
  }

  void _setVariant(String value) {
    setState(() {
      _variant = value;
      _selectedMode = switch (value) {
        'emergencia' => 'emergencia',
        'panico-camuflado' => 'camuflado',
        _ => 'discreto',
      };
    });
  }

  Widget _badge(String label, {Color? color, Color? textColor}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: color ?? const Color(0xFFEAF2FB),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: const Color(0xFFCFDCEA)),
      ),
      child: Text(label, style: TextStyle(color: textColor ?? const Color(0xFF003D7A), fontWeight: FontWeight.w700, fontSize: 12)),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Vita Guard'),
        centerTitle: false,
        backgroundColor: Colors.white,
        foregroundColor: const Color(0xFF0F1E33),
        elevation: 0.5,
        actions: [Padding(padding: const EdgeInsets.only(right: 12), child: _badge(_onboarded ? 'Pronto' : 'Primeiro acesso'))],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _screenIndex,
        onDestinationSelected: (value) => setState(() => _screenIndex = value),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.login_outlined), selectedIcon: Icon(Icons.login), label: 'Login'),
          NavigationDestination(icon: Icon(Icons.app_registration_outlined), selectedIcon: Icon(Icons.app_registration), label: 'Cadastro'),
          NavigationDestination(icon: Icon(Icons.health_and_safety_outlined), selectedIcon: Icon(Icons.health_and_safety), label: 'Status'),
          NavigationDestination(icon: Icon(Icons.history_outlined), selectedIcon: Icon(Icons.history), label: 'Histórico'),
        ],
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            _buildTopSummary(),
            const SizedBox(height: 16),
            if (_screenIndex == 0) _buildHomeScreen(),
            if (_screenIndex == 1) _buildLoginScreen(),
            if (_screenIndex == 2) _buildSignupScreen(),
            if (_screenIndex == 3) _buildStatusScreen(),
            if (_screenIndex == 4) _buildHistoryScreen(),
          ],
        ),
      ),
    );
  }

  Widget _buildTopSummary() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF0B5EA8), Color(0xFFEFF6FD)]),
        borderRadius: BorderRadius.circular(24),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              _badge('Vita Guard', color: const Color(0xFFFFFFFF), textColor: const Color(0xFF0B5EA8)),
              const SizedBox(width: 8),
              _badge(_variant == 'emergencia' ? 'Emergência' : (_variant == 'panico-camuflado' ? 'Pânico camuflado' : 'Pânico discreto')),
            ],
          ),
          const SizedBox(height: 10),
          const Text('Primeira execução, vinculação do aparelho e operação automática.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 18)),
          const SizedBox(height: 8),
          const Text('Cadastro livre ou assistido, login automático e GPS com fallback manual.', style: TextStyle(color: Colors.white70)),
        ],
      ),
    );
  }

  Widget _buildHomeScreen() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (!_onboarded)
          Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Primeiro acesso', style: TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF003D7A))),
                SizedBox(height: 8),
                Text('O app leva o usuário ao signup antes de liberar o uso operacional.'),
              ],
            ),
          ),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            _badge('Origem: $_registrationSource'),
            _badge('Fingerprint: ${_fingerprint.isEmpty ? 'não vinculada' : _fingerprint}'),
            _badge('Token: ${_token.isEmpty ? 'não salvo' : 'salvo'}'),
          ],
        ),
        const SizedBox(height: 16),
        _variantSelector(),
        const SizedBox(height: 16),
        _actionCard(),
      ],
    );
  }

  Widget _variantSelector() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Variação operacional', style: TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ChoiceChip(label: const Text('Pânico camuflado'), selected: _variant == 'panico-camuflado', onSelected: (_) => _setVariant('panico-camuflado')),
            ChoiceChip(label: const Text('Pânico discreto'), selected: _variant == 'panico-discreto', onSelected: (_) => _setVariant('panico-discreto')),
            ChoiceChip(label: const Text('Emergência'), selected: _variant == 'emergencia', onSelected: (_) => _setVariant('emergencia')),
          ],
        ),
      ],
    );
  }

  Widget _actionCard() {
    final title = switch (_variant) {
      'panico-camuflado' => 'Seu IMC',
      'emergencia' => 'Emergência assistencial',
      _ => 'Ação rápida e segura',
    };
    final description = switch (_variant) {
      'panico-camuflado' => 'A interface simula um utilitário de saúde com IMC funcional e acesso oculto.',
      'emergencia' => 'Fluxo clínico com status, histórico e acompanhamento do caso.',
      _ => 'Botão claro, elegante e pronto para resposta imediata.',
    };
    final buttonLabel = switch (_variant) {
      'panico-camuflado' => 'ATIVAR IMC DE SEGURANÇA',
      'emergencia' => 'ABRIR FLUXO ASSISTENCIAL',
      _ => 'ATIVAR AJUDA AGORA',
    };
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
          const SizedBox(height: 8),
          Text(description, style: const TextStyle(color: Color(0xFF5C6B7F))),
          const SizedBox(height: 14),
          if (_variant == 'panico-camuflado') ...[
            _metricLine('Peso', '72 kg'),
            _metricLine('Altura', '1,68 m'),
            const SizedBox(height: 10),
            _metricLine('Resultado do IMC', '25,5'),
          ],
          const SizedBox(height: 14),
          FilledButton(
            onPressed: () => setState(() => _statusMessage = 'Ação crítica registrada.'),
            child: Text(buttonLabel),
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: _captureLocation,
            child: Text(_gpsBusy ? 'Capturando GPS...' : 'Usar GPS do aparelho'),
          ),
        ],
      ),
    );
  }

  Widget _metricLine(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [Text(label, style: const TextStyle(color: Color(0xFF5C6B7F))), Text(value, style: const TextStyle(fontWeight: FontWeight.w700))],
      ),
    );
  }

  Widget _buildSignupScreen() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
      child: Form(
        key: _signupFormKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Cadastro inicial do aparelho', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
            const SizedBox(height: 8),
            const Text('Primeiro acesso livre ou assistido; depois do vínculo, o login fica automático neste aparelho.'),
            const SizedBox(height: 16),
            TextFormField(controller: _nameController, decoration: const InputDecoration(labelText: 'Nome'), validator: _requiredField),
            TextFormField(controller: _emailController, decoration: const InputDecoration(labelText: 'Email'), validator: _requiredField),
            TextFormField(controller: _cpfController, decoration: const InputDecoration(labelText: 'CPF'), validator: _requiredField),
            TextFormField(controller: _passwordController, decoration: const InputDecoration(labelText: 'Senha'), obscureText: true, validator: _requiredField),
            const SizedBox(height: 12),
            const Text('Origem de entrada', style: TextStyle(fontWeight: FontWeight.w700)),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Convite / apoio da equipe'),
              subtitle: const Text('Acesso com token ou credencial pré-cadastrada'),
              value: _inviteMode,
              onChanged: (value) => setState(() => _inviteMode = value),
            ),
            if (_inviteMode) ...[
              TextFormField(controller: _inviteTokenController, decoration: const InputDecoration(labelText: 'Token do convite'), validator: _requiredField),
              TextFormField(controller: _inviteUserController, decoration: const InputDecoration(labelText: 'Usuário pré-cadastrado'), validator: _requiredField),
              TextFormField(controller: _inviteSecretController, decoration: const InputDecoration(labelText: 'Senha / credencial'), obscureText: true, validator: _requiredField),
            ],
            const SizedBox(height: 12),
            const Text('Modo padrão'),
            Wrap(
              spacing: 8,
              children: [
                ChoiceChip(label: const Text('Pânico camuflado'), selected: _selectedMode == 'camuflado', onSelected: (_) => setState(() => _selectedMode = 'camuflado')),
                ChoiceChip(label: const Text('Pânico discreto'), selected: _selectedMode == 'discreto', onSelected: (_) => setState(() => _selectedMode = 'discreto')),
                ChoiceChip(label: const Text('Emergência'), selected: _selectedMode == 'emergencia', onSelected: (_) => setState(() => _selectedMode = 'emergencia')),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(child: _stateChip('Fingerprint', _fingerprint.isEmpty ? 'não vinculada' : _fingerprint)),
                const SizedBox(width: 8),
                Expanded(child: _stateChip('GPS', _locationState)),
              ],
            ),
            const SizedBox(height: 12),
            TextFormField(controller: _manualLocationController, decoration: const InputDecoration(labelText: 'Localização manual de fallback')),            
            const SizedBox(height: 12),
            FilledButton(onPressed: _submitSignup, child: const Text('CRIAR CONTA VITA GUARD')),
            const SizedBox(height: 8),
            OutlinedButton(onPressed: () => _captureLocation(manualFallback: true), child: const Text('USAR LOCALIZAÇÃO MANUAL')),
            const SizedBox(height: 12),
            Text(_signupMessage, style: const TextStyle(color: Color(0xFF5C6B7F))),
          ],
        ),
      ),
    );
  }

  Widget _stateChip(String label, String value) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: const Color(0xFFF6F9FC), borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFCFDCEA))),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF5C6B7F))), const SizedBox(height: 4), Text(value, style: const TextStyle(fontWeight: FontWeight.w700))]),
    );
  }

  Widget _buildLoginScreen() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
      child: Form(
        key: _loginFormKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Login do paciente ou cuidador', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
            const SizedBox(height: 8),
            const Text('Entrada controlada para manter o vínculo com a origem do cadastro.'),
            const SizedBox(height: 16),
            TextFormField(controller: _loginEmailController, decoration: const InputDecoration(labelText: 'Email'), validator: _requiredField),
            TextFormField(controller: _loginPasswordController, decoration: const InputDecoration(labelText: 'Senha'), obscureText: true, validator: _requiredField),
            const SizedBox(height: 12),
            FilledButton(onPressed: _submitLogin, child: const Text('ENTRAR')),
            const SizedBox(height: 12),
            _stateChip('Sessão', _token.isEmpty ? 'aguardando login' : 'sessão ativa'),
            const SizedBox(height: 8),
            Text(_loginMessage, style: const TextStyle(color: Color(0xFF5C6B7F))),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusScreen() {
    return Column(
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            const Text('Status do atendimento', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
            const SizedBox(height: 8),
            Text(_statusMessage, style: const TextStyle(color: Color(0xFF5C6B7F))),
            const SizedBox(height: 12),
            _stateChip('GPS', _locationState),
            const SizedBox(height: 8),
            _stateChip('Coordenadas', _locationCoords),
            const SizedBox(height: 8),
            _stateChip('Manual', _manualLocationState),
          ]),
        ),
      ],
    );
  }

  Widget _buildHistoryScreen() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFCFDCEA))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: const [
          Text('Histórico de eventos', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
          SizedBox(height: 12),
          _TimelineItem(time: '12:40', label: 'abertura do evento', status: 'Aberto', active: true),
          _TimelineItem(time: '12:41', label: 'notificação enviada', status: 'Concluído'),
          _TimelineItem(time: '12:45', label: 'retorno da equipe', status: 'Aguardando', active: true),
        ],
      ),
    );
  }

  String? _requiredField(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Campo obrigatório';
    }
    return null;
  }
}

class _TimelineItem extends StatelessWidget {
  const _TimelineItem({required this.time, required this.label, required this.status, this.active = false});

  final String time;
  final String label;
  final String status;
  final bool active;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFFF6F9FC),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: active ? const Color(0xFFCFDCEA) : const Color(0xFFE5EDF5)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(time, style: const TextStyle(fontWeight: FontWeight.w800)), Text(label, style: const TextStyle(color: Color(0xFF5C6B7F)))]),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(color: active ? const Color(0xFFFFE6E8) : const Color(0xFFE7F6F0), borderRadius: BorderRadius.circular(999)),
            child: Text(status, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }
}
