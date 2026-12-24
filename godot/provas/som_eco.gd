extends SceneTree
# Resposta da reverberação do Godot a um estalo, em energia por 50 ms, para acertar o eco de caverna pela sala do jogo. Cada argumento é um conjunto: sala,abafa,espalha,atraso_ms,volta
#   node godot/ferramentas/vez.mjs leve provas/som_eco.gd -- .75,.6,1,150,.4 .8,.5,1,110,.4
func _init() -> void: _v.call_deferred()
func _v() -> void:
	var hz := AudioServer.get_mix_rate()
	AudioServer.set_bus_mute(0, true)
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = int(hz)
	var b := PackedByteArray()
	b.resize(400)
	b.encode_s16(0, 32767)
	w.data = b
	var caps := []
	for a in OS.get_cmdline_user_args():
		var o := a.split_floats(",")
		var i := AudioServer.bus_count
		AudioServer.add_bus()
		var r := AudioEffectReverb.new()
		r.dry = 0
		r.wet = 1
		r.room_size = o[0]
		r.damping = o[1]
		r.spread = o[2]
		r.predelay_msec = o[3]
		r.predelay_feedback = o[4]
		var c := AudioEffectCapture.new()
		c.buffer_length = 5
		AudioServer.add_bus_effect(i, r)
		AudioServer.add_bus_effect(i, c)
		var p := AudioStreamPlayer.new()
		root.add_child(p)
		p.stream = w
		p.bus = AudioServer.get_bus_name(i)
		caps.append([a, c])
		p.play()
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < 3500: await process_frame
	for x in caps:
		var q: PackedVector2Array = x[1].get_buffer(x[1].get_frames_available())
		var ini := 0
		while ini < q.size() and absf(q[ini].x) < 1e-7: ini += 1
		var f := PackedFloat32Array()
		for n in range(ini, q.size()): f.append(q[n].x)
		FileAccess.open("user://eco-%s.f32" % x[0].replace(",", "_"), FileAccess.WRITE).store_buffer(f.to_byte_array())
	print("ECO ", hz, " ", ProjectSettings.globalize_path("user://"))
	quit()
